import fs from 'fs';
import path from 'path';
import { canonicalUrl } from '../../../src/lib/canonicalUrl.mjs';
import { OFFICE_SERVICE_ID, officeModelListSchema, officeServiceSchema } from '../../../src/lib/officeCatalog.mjs';

export function generateJSONLD(knowledge, outDir) {
  const schemaDir = path.join(outDir, 'ai', 'schema');
  if (!fs.existsSync(schemaDir)) fs.mkdirSync(schemaDir, { recursive: true });

  const orgId = "https://creativosespacios.mx/#organization";
  const websiteId = "https://creativosespacios.mx/#website";

  const org = knowledge.organization;

  // OfferCatalog
  const offerCatalog = {
    "@type": "OfferCatalog",
    "name": "Catálogo de Servicios",
    "itemListElement": knowledge.services.filter(s => s.id !== OFFICE_SERVICE_ID).map(s => ({
      "@type": "Offer",
      "itemOffered": {
        "@type": "Service",
        "@id": `${canonicalUrl(s.canonicalPath)}#${s.id.split(':')[1]}`,
        "name": s.name,
        "description": s.description
      }
    }))
  };

  const organizationJSONLD = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": orgId,
    "name": org.name,
    "legalName": org.legalName,
    "description": org.description,
    "url": canonicalUrl("/"),
    "telephone": org.contact.telephone,
    "email": org.contact.email,
    "address": {
      "@type": "PostalAddress",
      "streetAddress": org.contact.address,
      "addressCountry": org.country
    },
    "hasOfferCatalog": offerCatalog
  };

  fs.writeFileSync(path.join(schemaDir, 'organization.jsonld'), JSON.stringify(organizationJSONLD, null, 2));

  const websiteJSONLD = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": websiteId,
    "url": canonicalUrl("/"),
    "name": org.name,
    "publisher": { "@id": orgId },
    "inLanguage": org.language
  };

  fs.writeFileSync(path.join(schemaDir, 'website.jsonld'), JSON.stringify(websiteJSONLD, null, 2));

  const servicesJSONLD = {
    "@context": "https://schema.org",
    ...offerCatalog
  };

  fs.writeFileSync(path.join(schemaDir, 'services.jsonld'), JSON.stringify(servicesJSONLD, null, 2));

  const officeService = knowledge.services.find(service => service.id === OFFICE_SERVICE_ID);
  if (officeService) {
    const coverage = knowledge.coverage.filter(area => officeService.coverageIds.includes(area.id));
    const officeSchema = {
      '@context': 'https://schema.org',
      '@graph': [
        officeServiceSchema(officeService, coverage),
        officeModelListSchema(officeService, knowledge['office-models'], org.name),
      ],
    };
    fs.writeFileSync(path.join(schemaDir, 'office-models.jsonld'), JSON.stringify(officeSchema, null, 2));
  }
}
