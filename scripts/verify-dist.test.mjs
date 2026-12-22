import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const command = path.join(path.dirname(fileURLToPath(import.meta.url)), 'verify-dist.mjs');
const domain = 'https://creativosespacios.mx';
const slash = r => r === '/' ? r : r.replace(/\/+$/, '') + '/';
function write(root, name, value) {
  const file = path.join(root, name);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, value);
}
function html(route, title) {
  return '<html><head><title>' + title + '</title><meta name="description" content="Texto comercial" />' +
    '<link rel="canonical" href="' + domain + slash(route) + '" />' +
    '<link rel="stylesheet" href="/assets/site.css" />' +
    '<script src="/assets/site.js"></script></head>' +
    '<body><h1>' + title + '</h1><p>Contenido propio de la página.</p></body></html>';
}
function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ce-html-03-'));
  t.after(() => fs.rmSync(root, {recursive:true, force:true}));
  write(root, 'src/config/routes.json', JSON.stringify([
    {path:'/',prerender:true,sitemap:true},
    {path:'/compra-contenedores-cdmx',prerender:true,sitemap:true},
    {path:'/404',prerender:true,sitemap:false}
  ]));
  write(root, 'dist/sitemap.xml', '<urlset>' + ['/', '/compra-contenedores-cdmx/']
    .map(p => '<url><loc>' + domain + p + '</loc></url>').join('') + '</urlset>');
  write(root, 'public/.htaccess', 'RewriteEngine On');
  write(root, 'dist/.htaccess', 'RewriteEngine On');
  write(root, 'dist/index.html', html('/', 'Inicio CE'));
  write(root, 'dist/compra-contenedores-cdmx/index.html', html('/compra-contenedores-cdmx','Comprar contenedor CDMX'));
  write(root, 'dist/blog/post/index.html', html('/blog/post','Artículo de contenedores'));
  write(root, 'dist/404.html', html('/404','404 - Página no encontrada'));
  write(root, 'dist/assets/site.js', 'console.log(1)');
  write(root, 'dist/assets/site.css', 'body{margin:0}');
  return root;
}
const run = (root, ...args) => spawnSync(process.execPath, [command, root, ...args], {encoding:'utf8', timeout:10000});

test('build íntegro: se acepta e informa cada ruta', t => {
  const r=run(fixture(t)); assert.equal(r.status,0,r.stderr);
  assert.match(r.stdout,/4 correctas, 0 defectuosas/);
});
for (const [name, edit, evidence] of [
  ['HTML ausente', root => fs.rmSync(path.join(root,'dist/compra-contenedores-cdmx/index.html')), /falta compra-contenedores-cdmx/],
  ['HTML genérico', root => write(root,'dist/compra-contenedores-cdmx/index.html','<title>Creativos Espacios | Infraestructura Modular</title>'), /HTML genérico/],
  ['canonical equivocado', root => write(root,'dist/compra-contenedores-cdmx/index.html',html('/','Comprar contenedor CDMX')), /canonical incorrecto/],
  ['fallback 404', root => write(root,'dist/compra-contenedores-cdmx/index.html',html('/compra-contenedores-cdmx','404 - Página no encontrada')), /Fallback 404/],
  ['bundle JS faltante', root => fs.rmSync(path.join(root,'dist/assets/site.js')), /Recurso ausente/],
  ['HTML idéntico al inicio', root => write(root,'dist/compra-contenedores-cdmx/index.html',fs.readFileSync(path.join(root,'dist/index.html'))), /HTML idéntico/],
  ['sitemap con artículos', root => write(root,'dist/sitemap.xml','<urlset>' + ['/', '/compra-contenedores-cdmx/', '/blog/post/'].map(p => '<url><loc>' + domain + p + '</loc></url>').join('') + '</urlset>'), /sitemap\.xml no debe listar artículos/],
  ['htaccess ausente', root => fs.rmSync(path.join(root,'dist/.htaccess')), /Falta dist\/\.htaccess/]
]) {
  test('rechaza ' + name, t => {
    const root=fixture(t); edit(root); const r=run(root);
    assert.equal(r.status,1,name + ': ' + r.stdout); assert.match(r.stderr,evidence);
  });
}
test('umbral de artículos es opcional', t => {
  const root=fixture(t); assert.equal(run(root).status,0);
  assert.equal(run(root,'--min-blog=2').status,1);
});
test('manifiesto SHA256 solamente tras éxito', t => {
  const root=fixture(t), out=path.join(root,'ce-dist-manifest.sha256');
  assert.equal(run(root,'--manifest').status,0); assert.ok(fs.existsSync(out));
  assert.match(fs.readFileSync(out,'utf8'),/assets\/site\.js/);
});

test('rechaza un dist sin artículos prerenderizados', t => {
  const root=fixture(t);
  fs.rmSync(path.join(root,'dist/blog'),{recursive:true});
  const r=run(root); assert.equal(r.status,1); assert.match(r.stderr,/Blog incompleto/);
});

test('rechaza un loc de sitemap sin barra final', t => {
  const root=fixture(t);
  write(root,'dist/sitemap.xml','<urlset><url><loc>' + domain + '/</loc></url><url><loc>' + domain + '/compra-contenedores-cdmx</loc></url></urlset>');
  const r=run(root); assert.equal(r.status,1); assert.match(r.stderr,/fuera de la regla de barra final/);
});
test('rechaza una canónica sin barra final', t => {
  const root=fixture(t);
  write(root,'dist/compra-contenedores-cdmx/index.html',html('/compra-contenedores-cdmx','Comprar contenedor CDMX').replace('/compra-contenedores-cdmx/"','/compra-contenedores-cdmx"'));
  const r=run(root); assert.equal(r.status,1); assert.match(r.stderr,/canonical incorrecto/);
});
test('el índice /blog/ es válido en sitemap.xml (no es un artículo)', t => {
  const root=fixture(t);
  write(root,'src/config/routes.json',JSON.stringify([
    {path:'/',prerender:true,sitemap:true},{path:'/compra-contenedores-cdmx',prerender:true,sitemap:true},
    {path:'/blog',prerender:true,sitemap:true},{path:'/404',prerender:true,sitemap:false}]));
  write(root,'dist/sitemap.xml','<urlset>' + ['/', '/compra-contenedores-cdmx/', '/blog/']
    .map(p => '<url><loc>' + domain + p + '</loc></url>').join('') + '</urlset>');
  write(root,'dist/blog/index.html',html('/blog','Blog de contenedores'));
  const r=run(root); assert.equal(r.status,0,r.stderr + r.stdout);
});

test('rechaza JSON-LD inválido', t => {
  const root=fixture(t);
  write(root,'dist/compra-contenedores-cdmx/index.html',html('/compra-contenedores-cdmx','Comprar contenedor CDMX')
    .replace('</head>','<script type="application/ld+json">{"@context": </script></head>'));
  const r=run(root); assert.equal(r.status,1); assert.match(r.stderr,/JSON-LD inválido/);
});
test('acepta JSON-LD válido y una alterna Markdown existente', t => {
  const root=fixture(t);
  write(root,'dist/ai/cases.md','# Casos');
  write(root,'dist/compra-contenedores-cdmx/index.html',html('/compra-contenedores-cdmx','Comprar contenedor CDMX')
    .replace('</head>','<script type="application/ld+json">{"@context":"https://schema.org"}</script>' +
      '<link rel="alternate" type="text/markdown" href="' + domain + '/ai/cases.md" /></head>'));
  const r=run(root); assert.equal(r.status,0,r.stderr + r.stdout);
});
test('rechaza una alterna Markdown que no existe en dist', t => {
  const root=fixture(t);
  write(root,'dist/compra-contenedores-cdmx/index.html',html('/compra-contenedores-cdmx','Comprar contenedor CDMX')
    .replace('</head>','<link rel="alternate" type="text/markdown" href="/ai/no-existe.md" /></head>'));
  const r=run(root); assert.equal(r.status,1); assert.match(r.stderr,/Alterna Markdown ausente/);
});

const aiIndex = (links = ['/llms.txt', '/llms-full.txt', '/ai/README.md', '/ai/content-manifest.json']) =>
  '<html lang="es-MX"><head><title>Recursos</title><link rel="canonical" href="' + domain + '/ai/" /></head><body><h1>Recursos</h1>' +
  links.map(href => '<a href="' + href + '">r</a>').join('') + '</body></html>';
function aiFixture(t, indexHtml) {
  const root = fixture(t);
  write(root, 'public/ai/README.md', '# r');
  for (const name of ['llms.txt', 'llms-full.txt', 'ai/README.md', 'ai/content-manifest.json']) write(root, 'dist/' + name, 'x');
  if (indexHtml) write(root, 'dist/ai/index.html', indexHtml);
  return root;
}
test('acepta el índice /ai/ con sus destinos', t => {
  const r = run(aiFixture(t, aiIndex())); assert.equal(r.status, 0, r.stderr);
});
for (const [name, indexHtml, evidence] of [
  ['índice /ai/ ausente', null, /Falta dist\/ai\/index\.html/],
  ['índice /ai/ con enlace roto', aiIndex(['/llms.txt', '/llms-full.txt', '/ai/README.md', '/ai/content-manifest.json', '/ai/no-existe.md']), /enlace sin destino en dist: \/ai\/no-existe\.md/],
  ['índice /ai/ sin enlace obligatorio', aiIndex(['/llms.txt']), /falta el enlace a \/llms-full\.txt/],
  ['índice /ai/ con JavaScript', aiIndex() + '<script>1</script>', /no debe depender de JavaScript/],
  ['índice /ai/ con canonical equivocado', aiIndex().replace(domain + '/ai/', domain + '/'), /canonical incorrecto/]
]) {
  test('rechaza ' + name, t => {
    const r = run(aiFixture(t, indexHtml)); assert.equal(r.status, 1); assert.match(r.stderr, evidence);
  });
}

// Precios de oficina: el HTML inicial trae los precios con el formato único y un Offer coherente por modelo.
const officeRecords = [
  { modelId: 'office-model:20ft-type-01', name: 'Oficina 20 FT tipo 01', amount: 1234.5, currency: 'MXN' },
  { modelId: 'office-model:40ft-type-04', name: 'Oficina 40 FT tipo 04', amount: 98765.43, currency: 'MXN' },
];
function officeFixture(t, { text = '$ 1,234.50 MXN $ 98,765.43 MXN', prices = ['1234.50', '98765.43'] } = {}) {
  const root = fixture(t);
  write(root, 'src/knowledge/office-prices.json', JSON.stringify(officeRecords));
  const anchors = ['oficina-20ft-tipo-01', 'oficina-40ft-tipo-04'];
  const ld = { '@graph': prices.map((price, i) => ({ '@type': 'Product', offers: { '@type': 'Offer', price, priceCurrency: 'MXN', url: domain + '/soluciones/oficinas/#' + anchors[i] } })) };
  write(root, 'dist/soluciones/oficinas/index.html',
    '<html><head><title>Oficinas</title><link rel="canonical" href="' + domain + '/soluciones/oficinas/" />' +
    '<script type="application/ld+json">' + JSON.stringify(ld) + '</script></head><body><h1>Oficinas</h1><p>' + text + '</p></body></html>');
  return root;
}
test('acepta los precios de oficina con formato único y JSON-LD coherente', t => {
  const r = run(officeFixture(t)); assert.equal(r.status, 0, r.stderr + r.stdout);
});
test('rechaza un precio de oficina con otro formato en el HTML inicial', t => {
  const r = run(officeFixture(t, { text: '$1,234.50 MXN $ 98,765.43 MXN' })); assert.equal(r.status, 1);
  assert.match(r.stderr, /Precio de oficina ausente.*\$ 1,234\.50 MXN/);
});
test('rechaza un Offer cuya cifra difiere de la fuente única', t => {
  const r = run(officeFixture(t, { prices: ['1234.50', '98765.44'] })); assert.equal(r.status, 1);
  assert.match(r.stderr, /Offer con price 98765\.43/);
});
