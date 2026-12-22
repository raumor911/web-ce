import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function validateArtifacts(tmpDir) {
  const manifestPath = path.join(tmpDir, 'ai', 'content-manifest.json');
  if (!fs.existsSync(manifestPath)) {
    throw new Error('Manifest not found in shadow build');
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
  const filesToCheck = manifest.resources.map(r => r.path);
  
  for (const filePath of filesToCheck) {
    const fullPath = path.join(tmpDir, filePath.replace('/ai/', 'ai/').replace(/^\//, ''));
    if (!fs.existsSync(fullPath)) {
      throw new Error(`Artifact listed in manifest not found: ${filePath}`);
    }
    const content = fs.readFileSync(fullPath, 'utf-8');
    if (/\[VALIDAR\]|\b(?:TODO|TBD)\b|example\.com/.test(content)) {
      throw new Error(`Placeholder found in public artifact: ${filePath}`);
    }
  }

  for (const resource of ['/ai/office-models.md', '/ai/office-models.json', '/ai/schema/office-models.jsonld']) {
    if (!filesToCheck.includes(resource)) throw new Error(`Missing office artifact in manifest: ${resource}`);
  }
  for (const filename of ['llms.txt', 'llms-full.txt']) {
    const content = fs.readFileSync(path.join(tmpDir, filename), 'utf-8');
    if (!content.includes('## Oficinas móviles y oficinas modulares') || !content.includes('/ai/office-models.md')) {
      throw new Error(`Missing office section or catalog link in ${filename}`);
    }
  }

  const schema = JSON.parse(fs.readFileSync(path.join(tmpDir, 'ai/schema/office-models.jsonld'), 'utf-8'));
  const modelList = schema['@graph'].find(node => node['@type'] === 'ItemList');
  const models = JSON.parse(fs.readFileSync(path.join(tmpDir, 'ai/office-models.json'), 'utf-8'));
  if (models.length !== 6 || !modelList || modelList.itemListElement.length !== models.length ||
      !models.every((model, i) => model.canonicalPath.endsWith('/#' + model.anchor) &&
        model.localIntentPath.endsWith('/') && modelList.itemListElement[i].item.url.endsWith(model.canonicalPath)) ||
      /"availability"|"priceValidUntil"|"aggregateRating"|"review"/.test(JSON.stringify(schema))) {
    throw new Error('Office schema or canonical routes do not match the public office catalog');
  }
  
  // Verify fingerprint matching
  const kgPath = path.join(tmpDir, 'ai', 'knowledge-graph.json');
  if (fs.existsSync(kgPath)) {
    const kg = JSON.parse(fs.readFileSync(kgPath, 'utf-8'));
    if (kg.knowledgeFingerprint !== manifest.knowledgeFingerprint) {
      throw new Error('Fingerprint mismatch between manifest and knowledge graph');
    }
    const nodes = new Set(kg.nodes.map(node => node.id));
    if (nodes.size !== kg.nodes.length || kg.edges.some(edge => !nodes.has(edge.source) || !nodes.has(edge.target))) {
      throw new Error('Knowledge graph has duplicate nodes or dangling edges');
    }
  }
}

// If run directly
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log('🔍 Validating artifacts in .tmp/semantic-core...');
  try {
    const tmpDir = path.join(__dirname, '../../../.tmp/semantic-core');
    validateArtifacts(tmpDir);
    console.log('✅ Artifacts validation passed.');
  } catch (err) {
    console.error(`❌ Validation failed: ${err.message}`);
    process.exit(1);
  }
}
