export type FaqRow = {
	id: string;
	kategori: string;
	pertanyaan: string;
	jawaban: string;
	urutan: number;
	status: number;
	createdAt: string;
	updatedAt: string;
	createdBy?: string | null;
	updatedBy?: string | null;
};

export type FaqItem = FaqRow;
export type FaqListItem = FaqRow;
export type FaqDetail = FaqRow;

export type FaqFilter = {
	search?: string;
	kategori?: string;
	status?: number;
	page?: number;
	limit?: number;
};

export type GetFaqListParams = FaqFilter;

export type GetOneFaqParams = { id?: string };

export type FaqCreateInput = {
	kategori?: string | null;
	pertanyaan: string;
	jawaban: string;
	urutan?: number | null;
};

export type FaqUpdateInput = Partial<FaqCreateInput | { status: number }>;
