import { Knowledge } from './index';
import { ID, Organization, Service, Product, Configuration, UseCase, FAQ, Claim, Coverage, Industry, CanonicalAnswer, Intent, Location, PriceBookEntry, Condition, InventoryEntry, PublicContainerOffer } from '../types/semantic';

export const SemanticSelectors = {
  getOrganization: (): Organization => Knowledge.organization,
  
  getServiceById: (id: ID): Service | undefined => 
    Knowledge.services.find(s => s.id === id),
  
  getServices: (): Service[] => Knowledge.services,

  getOfficeModelsForService: (serviceId: ID) =>
    Knowledge.officeModels.filter(model => model.serviceId === serviceId),

  getOfficeModelById: (id: ID) =>
    Knowledge.officeModels.find(model => model.id === id),

  getOfficeModelsForUseCase: (useCaseId: ID) =>
    Knowledge.officeModels.filter(model => model.useCaseIds.includes(useCaseId)),

  getIntentById: (id: ID) =>
    Knowledge.intents.find(intent => intent.id === id && intent.status === 'published' && intent.visibility === 'public'),
  
  getServiceByPath: (path: string): Service | undefined => {
    // Normalize path to match canonicalPath format (slashless except home)
    const normalizedPath = path === '/' ? '/' : path.replace(/\/$/, '');
    return Knowledge.services.find(s => s.canonicalPath === normalizedPath);
  },

  getProductById: (id: ID): Product | undefined =>
    Knowledge.products.find(p => p.id === id),

  getUseCaseById: (id: ID): UseCase | undefined =>
    Knowledge.useCases.find(u => u.id === id),

  getConfigurationById: (id: ID): Configuration | undefined =>
    Knowledge.configurations.find(c => c.id === id),

  getLocationById: (id: ID): Location | undefined =>
    Knowledge.locations.find(l => l.id === id),

  getLocations: (): Location[] => Knowledge.locations,

  getProductsForService: (serviceId: ID): Product[] => {
    const service = Knowledge.services.find(s => s.id === serviceId);
    if (!service || !service.productIds) return [];
    return Knowledge.products.filter(p => service.productIds!.includes(p.id));
  },
  
  getConfigurationsForService: (serviceId: ID): Configuration[] => {
    const service = Knowledge.services.find(s => s.id === serviceId);
    if (!service || !service.configurationIds) return [];
    return Knowledge.configurations.filter(c => service.configurationIds!.includes(c.id));
  },
  
  getUseCasesForService: (serviceId: ID): UseCase[] => {
    const service = Knowledge.services.find(s => s.id === serviceId);
    if (!service || !service.useCaseIds) return [];
    return Knowledge.useCases.filter(u => service.useCaseIds!.includes(u.id));
  },

  getProductsForUseCase: (useCaseId: ID): Product[] => {
    const useCase = Knowledge.useCases.find(u => u.id === useCaseId);
    const productIds = useCase?.supportedProductIds ?? useCase?.baseProductIds ?? [];
    return Knowledge.products.filter(p => productIds.includes(p.id));
  },

  getUseCasesForProduct: (productId: ID): UseCase[] => {
    return Knowledge.useCases.filter(u => u.supportedProductIds?.includes(productId));
  },
  
  getFaqForService: (serviceId: ID): FAQ[] => {
    return Knowledge.faq.filter(f => f.serviceIds && f.serviceIds.includes(serviceId) && f.status === 'published');
  },
  
  getIndustriesForService: (serviceId: ID): Industry[] => {
    const service = Knowledge.services.find(s => s.id === serviceId);
    if (!service || !service.industryIds) return [];
    return Knowledge.industries.filter(i => service.industryIds!.includes(i.id));
  },
  
  getIntentsForService: (serviceId: ID): Intent[] => {
    return Knowledge.intents.filter(i => i.serviceIds && i.serviceIds.includes(serviceId) && i.status === 'published' && i.visibility === 'public');
  },
  
  getCoverageForService: (serviceId: ID): Coverage[] => {
    const service = Knowledge.services.find(s => s.id === serviceId);
    if (!service || !service.coverageIds) return [];
    return Knowledge.coverage.filter(c => service.coverageIds!.includes(c.id));
  },
  
  getCanonicalAnswers: (): CanonicalAnswer[] => Knowledge.canonicalAnswers,
  
  getVerifiedClaims: (): Claim[] => 
    Knowledge.claims.filter(c => c.status === 'verified' && c.visibility === 'public'),
    
  getFaqByCategory: (category: string): FAQ[] => {
    return Knowledge.faq.filter(f => 
      f.status === 'published' && (
        f.category === category ||
        (!f.category && f.tags?.includes(category))
      )
    );
  },
  
  getGeneralFaq: (): FAQ[] => {
    return SemanticSelectors.getFaqByCategory('general');
  },

  getLocationHierarchy: (locationId: ID): Location[] => {
    const hierarchy: Location[] = [];
    let currentId: ID | undefined = locationId;
    
    while (currentId) {
      const loc = Knowledge.locations.find(l => l.id === currentId);
      if (!loc) break;
      hierarchy.push(loc);
      currentId = loc.parentId;
    }
    
    return hierarchy;
  },

  /** "Iztapalapa, Ciudad de México (CDMX)": localidad más su entidad federativa, según la jerarquía. */
  getLocationLabel: (locationId: ID): string | undefined => {
    const [place, ...parents] = SemanticSelectors.getLocationHierarchy(locationId);
    if (!place) return undefined;
    const state = parents.find(item => item.type === 'federal_entity');
    if (!state) return place.name;
    const alias = state.id === 'loc:cdmx' ? ' (CDMX)' : '';
    return `${place.name}, ${state.name}${alias}`;
  },

  getOrganizationLocation: (): Location | undefined => {
    const org = Knowledge.organization;
    if (!org.locationId) return undefined;
    return SemanticSelectors.getLocationById(org.locationId);
  },

  // PriceBook Selectors
  getPrices: (): PriceBookEntry[] => Knowledge.pricebook,

  getPricesForProduct: (productId: ID): PriceBookEntry[] =>
    Knowledge.pricebook.filter(p => p.productId === productId),

  getActivePricesForProduct: (productId: ID): PriceBookEntry[] => {
    const now = new Date().toISOString().split('T')[0];
    return Knowledge.pricebook.filter(p => 
      p.productId === productId && 
      p.status === 'active' &&
      p.effectiveFrom <= now &&
      (!p.effectiveTo || p.effectiveTo >= now)
    );
  },

  getActivePrice: (query: { productId: ID, serviceId: ID, condition: Condition }): PriceBookEntry | undefined => {
    const now = new Date().toISOString().split('T')[0];
    return Knowledge.pricebook.find(p => 
      p.productId === query.productId &&
      p.serviceId === query.serviceId &&
      p.condition === query.condition &&
      p.status === 'active' &&
      p.effectiveFrom <= now &&
      (!p.effectiveTo || p.effectiveTo >= now)
    );
  },

  getRentalBillingNote: (): string | undefined =>
    Knowledge.commercial.find(policy => policy.id === 'commercial:rental')?.billingNote,

  // Inventory & Offers
  getInventory: (): InventoryEntry[] => Knowledge.inventory,

  getPublicOffers: (options: { serviceId: ID, condition: Condition, productId?: ID }): PublicContainerOffer[] => {
    const service = SemanticSelectors.getServiceById(options.serviceId);
    if (!service) return [];

    let products = SemanticSelectors.getProductsForService(options.serviceId);
    
    if (options.productId) {
      products = products.filter(p => p.id === options.productId);
    }
    
    return products.map(product => {
      const price = SemanticSelectors.getActivePrice({
        productId: product.id,
        serviceId: options.serviceId,
        condition: options.condition
      });

      // Simple mapping: one inventory entry per product for now
      const inventory = Knowledge.inventory.find(i => i.productId === product.id);
      const location = inventory ? SemanticSelectors.getLocationById(inventory.locationId) : undefined;

      return {
        id: `${options.serviceId}-${product.id}-${options.condition}`,
        product,
        service,
        condition: options.condition,
        price,
        inventory,
        location
      };
    });
  },

  getOneTripSaleOffers: (): PublicContainerOffer[] => {
    const policy = Knowledge.commercial.find(p => p.id === 'commercial:one-trip-sale');
    const serviceId = policy?.serviceIds?.[0] || 'service:container-sale';
    const service = SemanticSelectors.getServiceById(serviceId);
    if (!service || !policy?.productIds || !policy.conditions?.includes('one-trip')) return [];

    return policy.productIds
      .map(productId => SemanticSelectors.getProductById(productId))
      .filter((product): product is Product => Boolean(product))
      .map(product => ({
        id: `${serviceId}-${product.id}-one-trip`,
        product,
        service,
        condition: 'one-trip' as Condition
      }));
  },

  getGeneralContainerQuoteOffers: (): PublicContainerOffer[] => [
    ...SemanticSelectors.getPublicOffers({
      serviceId: 'service:container-sale',
      condition: 'used'
    }),
    ...SemanticSelectors.getPublicOffers({
      serviceId: 'service:container-rental',
      condition: 'used'
    }),
    ...SemanticSelectors.getOneTripSaleOffers()
  ]
};
