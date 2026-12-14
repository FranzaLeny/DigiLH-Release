import type { faq } from './faq.schema';

export type FaqRow = typeof faq.$inferSelect;
export type NewFaq = typeof faq.$inferInsert;

export interface FaqCreateInput {
	kategori?: string;
	pertanyaan: string;
	jawaban: string;
	urutan?: number;
}

export type FaqUpdateInput = Partial<FaqCreateInput & { status?: number }>;

export interface FaqQueryFilter {
	status?: number;
	kategori?: string;
	search?: string;
	page?: number;
	limit?: number;
	sort?: string | string[];
}
