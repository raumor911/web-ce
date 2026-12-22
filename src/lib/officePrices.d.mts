import type { OfficeModel } from '../types/semantic';

export interface OfficePriceRecord {
  id: string;
  modelId: string;
  name: string;
  amount: number;
  currency: string;
  taxIncluded: boolean;
  exclusions: string[];
  updatedAt: string;
}
type PriceCore = Pick<OfficeModel['price'], 'amount' | 'currency'>;

export const OFFICE_PRICE_EXCLUSIONS_LABEL: string;
export function formatOfficePrice(price: PriceCore): string;
export function officePriceNumber(price: Pick<PriceCore, 'amount'>): string;
export function formatOfficeExclusions(exclusions: readonly string[]): string;
export function withOfficePrices<T extends { id: string; price?: object }>(models: readonly T[], prices: readonly OfficePriceRecord[]): T[];
export function officePriceErrors(prices: unknown, models: readonly { id: string; price?: object }[]): string[];
export function officeOffer(model: { price: PriceCore }, ids: { url: string; sellerId: string }): Record<string, unknown>;
