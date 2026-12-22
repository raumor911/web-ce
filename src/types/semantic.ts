export type ID = string;

export interface AddressInfo {
  streetAddress: string;
  addressLocality: string;
  borough?: string;
  postalCode: string;
  addressRegion: string;
  addressCountry: string;
  formattedAddress: string;
}

export interface OpeningHours {
  /** Nombres de día de schema.org en inglés (Monday...). */
  dayOfWeek: string[];
  opens: string;
  closes: string;
  /** Texto visible en español. */
  display: string;
}

export interface ContactInfo {
  telephone: string;
  email: string;
  whatsapp: string;
  openingHours?: OpeningHours;
  address: AddressInfo;
}

export interface Organization {
  id: ID;
  name: string;
  legalName: string;
  description: string;
  preferredPositioning: string;
  coreProposition: string;
  country: string;
  language: string;
  contact: ContactInfo;
  canonicalUrl: string;
  locationId?: ID;
}

export type TransactionType = 'sale' | 'rental' | 'sale-or-rental' | 'custom-project';
export type AvailabilityPolicy = 'subject-to-confirmation' | 'immediate' | 'made-to-order';

export interface Service {
  id: ID;
  name: string;
  description: string;
  canonicalPath: string;
  localIntentPath?: string;
  transactionType: TransactionType;
  availabilityPolicy: AvailabilityPolicy;
  requiresAssessment: boolean;
  productIds?: ID[];
  configurationIds?: ID[];
  useCaseIds?: ID[];
  industryIds?: ID[];
  coverageIds?: ID[];
  claimIds?: ID[];
  sourceIds?: ID[];
  status: 'active' | 'deprecated';
}

export interface OfficeModel {
  id: ID;
  name: string;
  anchor: string;
  serviceId: ID;
  canonicalPath: string;
  localIntentPath: string;
  family: 'compact-office' | 'executive-operational-office';
  size: '20 FT' | '40 FT';
  isFinishedOffice: true;
  people: number;
  areaM2: number;
  dimensions: string;
  windows: string;
  outlets: string;
  outletsCount: number;
  lights: string;
  lightsCount: number;
  climate: string;
  climateShort: string;
  sanitary: string | null;
  circuits: string | null;
  desks: string | null;
  doors: string | null;
  features: string[];
  use: string;
  price: {
    amount: number;
    currency: string;
    exclusions: string[];
    type: 'catalog-reference' | 'active-commercial-price' | 'estimate' | 'pending-validation';
    status: 'review-required' | 'verified';
    taxIncluded: boolean | null;
    lastReviewedAt: string;
    reviewScope: string;
  };
  images: { sketch: string; sheet: string };
  imageAlt: { sketch: string; sheet: string };
  pdfPages: [number, number];
  baseProductId: ID;
  configurationIds: ID[];
  useCaseIds: ID[];
  industryIds: ID[];
  intentIds: ID[];
  coverageIds: ID[];
  claimIds: ID[];
  sourceIds: ID[];
  publicationStatus: 'public' | 'internal';
}

export interface Product {
  id: ID;
  name: string;
  description: string;
  category: string;
  dimensions: string; // Legacy field for compatibility
  classification?: {
    series: string;
    purpose: string;
    type: string;
    height: string;
  };
  isoSizeTypeCode?: string;
  externalDimensions?: {
    lengthMm: number;
    widthMm: number;
    heightMm: number;
  };
  nominalDimensions?: string;
  referenceInternalDimensions?: {
    lengthMm: number;
    widthMm: number;
    heightMm: number;
    note?: string;
  };
  referenceDoorOpening?: {
    widthMm: number;
    heightMm: number;
  };
  referenceVolumeM3?: number;
  features: string[];
  serviceIds?: ID[];
  useCaseIds?: ID[];
  claimIds?: ID[];
  sourceIds?: ID[];
}

export type Condition = 'used' | 'new' | 'one-trip';
export type PriceType = 'current' | 'promotional' | 'estimate';

export interface PriceBookEntry {
  id: ID;
  productId: ID;
  serviceId: ID;
  condition: Condition;
  currency: string; // ISO 4217
  amount: number;
  priceType: PriceType;
  unit: string;
  taxIncluded?: boolean;
  /** Unidades mínimas que se cobran (renta: 1 mes). */
  minimumBillingUnits?: number;
  effectiveFrom: string; // YYYY-MM-DD
  effectiveTo: string | null; // YYYY-MM-DD or null
  lastReviewedAt: string; // YYYY-MM-DD
  status: 'active' | 'inactive';
}

export interface Configuration {
  id: ID;
  name: string;
  description: string;
  features: string[];
  serviceIds?: ID[];
  useCaseIds?: ID[];
  sourceIds?: ID[];
}

export interface UseCase {
  id: ID;
  name: string;
  description: string;
  serviceIds?: ID[];
  productIds?: ID[];
  supportedProductIds?: ID[];
  baseProductIds?: ID[];
  industryIds?: ID[];
  sourceIds?: ID[];
  canonicalPath?: string;
  transactionStage?: TransactionStage;
  exampleExpressions?: string[];
}

export type LocationType = 'country' | 'federal_entity' | 'city' | 'borough' | 'metropolitan_area';

export interface Location {
  id: ID;
  name: string;
  slug: string;
  type: LocationType;
  countryCode: string;
  stateCode?: string;
  parentId?: ID;
  status: 'active' | 'deprecated';
  aliases?: string[];
}

export interface CommercialPolicy {
  billingNote?: string;
  id: ID;
  name: string;
  description: string;
  rules: string[];
  canonicalPath?: string;
  serviceIds?: ID[];
  productIds?: ID[];
  conditions?: Condition[];
  intentIds?: ID[];
  originType?: 'explicit' | 'derived' | 'internal';
  sourceIds?: ID[];
}

export interface Coverage {
  id: ID;
  name: string;
  type: 'national' | 'regional' | 'local';
  countryCode: string;
}

export interface Industry {
  id: ID;
  name: string;
  description: string;
}

export interface FAQ {
  id: ID;
  question: string;
  answer: string;
  category?: string;
  officeFacts?: 'models' | 'capacity' | 'sanitary' | 'climate';
  serviceIds?: ID[];
  sourceIds?: ID[];
  claimIds?: ID[];
  tags?: string[];
  status: 'draft' | 'published' | 'deprecated';
}

export type ClaimStatus = 'verified' | 'pending' | 'deprecated' | 'rejected' | 'verify-wording';
export type ClaimVisibility = 'public' | 'internal';
export type ClaimVolatility = 'stable' | 'periodic' | 'dynamic' | 'project-specific';

export type TransactionStage = 
  | 'discovery'
  | 'exploration'
  | 'selection'
  | 'comparison'
  | 'transactional'
  | 'validation'
  | 'logistics'
  | 'conversion';

export interface Terminology {
  id: ID;
  term: string;
  definition: string;
  context: 'preferred' | 'neutral' | 'incomplete' | 'avoid';
}

export interface CanonicalAnswer {
  id: ID;
  question: string;
  answer: string;
}

export interface Intent {
  id: ID;
  name: string;
  description: string;
  goal: string;
  need: string;
  canonicalPath?: string;
  commercialPolicyIds?: ID[];
  transactionStage: TransactionStage;
  timeHorizon?: string;
  useCaseIds?: ID[];
  serviceIds?: ID[];
  productIds?: ID[];
  configurationIds?: ID[];
  industryIds?: ID[];
  coverageIds?: ID[];
  exampleExpressions: string[];
  sourceIds?: ID[];
  status: 'draft' | 'published' | 'deprecated';
  visibility: 'public' | 'internal';
}

export interface Claim {
  id: ID;
  subjectId: ID;
  status: ClaimStatus;
  visibility: ClaimVisibility;
  volatility: ClaimVolatility;
  sourceIds: ID[];
  verifiedAt?: string;
  reviewAfter?: string;
  notes?: string;
}

export type SourceType = 'webpage' | 'internal-analysis' | 'case' | 'document' | 'customer-evidence' | 'image' | 'external-source';

export interface Source {
  id: ID;
  type: SourceType;
  url?: string;
  name: string;
  status: 'canonical' | 'reference' | 'deprecated';
}

export interface Case {
  id: ID;
  status: 'published' | 'draft';
  title: string;
  serviceIds?: ID[];
  productIds?: ID[];
  configurationIds?: ID[];
  useCaseIds?: ID[];
  industryIds?: ID[];
  location?: string;
  application?: string;
  operationalStatus?: string;
  imageIds?: ID[];
  claimIds?: ID[];
  sourceIds?: ID[];
  canonicalPath?: string;
  publishedAt?: string;
  lastVerifiedAt?: string;
}

export interface TerminologyEntry {
  id: ID;
  term: string;
  definition: string;
  context: string;
  avoid?: string[];
}

export interface InventoryEntry {
  id: ID;
  productId: ID;
  locationId: ID;
  stockStatus: 'in_stock' | 'low_stock' | 'out_of_stock' | 'on_request';
  quantityHint?: string;
  lastVerifiedAt: string;
}

export interface PublicContainerOffer {
  id: string; // Composite ID: serviceId + productId + condition
  product: Product;
  service: Service;
  condition: Condition;
  price?: PriceBookEntry;
  inventory?: InventoryEntry;
  location?: Location;
}
