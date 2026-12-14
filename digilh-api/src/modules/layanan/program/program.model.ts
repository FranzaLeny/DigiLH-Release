import type { program } from './program.schema';

export type ProgramRow = typeof program.$inferSelect;
export type NewProgram = typeof program.$inferInsert;

export type ProgramPublic = Pick<
	ProgramRow,
	| 'judul'
	| 'kategori'
	| 'deskripsi'
	| 'gambarSampul'
	| 'ringkasan'
	| 'highlight'
	| 'slug'
	| 'targetWilayah'
>;

export interface ProgramCreateInput {
	judul: string;
	kategori: string;
	highlight: string;
	ringkasan: string;
	deskripsi?: string | null;
	gambarSampul?: string | null;
	targetWilayah?: string | null;
	urutan?: number;
	status?: number;
}

export type ProgramUpdateInput = Partial<ProgramCreateInput>;

export interface ProgramQueryFilter {
	status?: number;
	kategori?: string;
	search?: string;
	page?: number;
	limit?: number;
	sort?: string | string[];
}
