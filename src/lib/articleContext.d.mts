export const READING_WORDS_PER_MINUTE: number;
export function decodeEntities(text: string): string;
export function htmlToText(html: string): string;
export function slugify(text: string): string;
export function readingMinutes(html: string, wpm?: number): number;
export interface OutlineItem { id: string; text: string; level: 2 | 3 }
export function buildArticleOutline(
  html: string,
  options?: { title?: string },
): { html: string; items: OutlineItem[]; showToc: boolean; hasManualToc: boolean };
export function resolvePublishedDate(
  cmsDate: string | undefined,
  contentHtml: string,
): { trusted: boolean; date: string | null; conflicts: string[] };
export function buildReviewPrompt(title: string, canonicalUrl: string): string;
export interface Assistant { id: string; name: string; url: string; prefillParam: string | null }
export const ASSISTANTS: Assistant[];
export function assistantHref(assistant: Assistant, prompt: string): string;
