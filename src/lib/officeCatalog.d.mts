import type { Coverage, FAQ, OfficeModel, Service } from '../types/semantic';

export const OFFICE_SERVICE_ID: string;
export const OFFICE_PRICE_NOTE: string;
export function officeModelPath(model: OfficeModel): string;
export function formatOfficePrice(price: OfficeModel['price']): string;
export function resolveOfficeFaq(faq: FAQ, models: readonly OfficeModel[]): FAQ;
export function officeServiceSchema(service: Service, coverage: readonly Coverage[]): Record<string, unknown>;
export function officeModelListSchema(
  service: Service,
  models: readonly OfficeModel[],
  brand: string,
): Record<string, unknown>;
