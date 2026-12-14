import type { kopSurat } from './kop-surat.schema';

export interface TextStyle {
	fontSize?: number;
	fontWeight?: 'normal' | 'bold';
	fontStyle?: 'normal' | 'italic';
	textAlign?: 'left' | 'center' | 'right';
	fontFamily?: string;
	letterSpacing?: number;
	lineHeight?: number;
	textTransform?: 'uppercase' | 'none';
}

export interface LogoStyle {
	width?: number;
	height?: number;
	objectFit?: 'contain' | 'cover';
}

export type KopSuratRow = typeof kopSurat.$inferSelect;
export type KopSuratColumnKey = keyof KopSuratRow;

export type KopSuratList = Pick<
	KopSuratRow,
	'id' | 'nama' | 'jenis' | 'status' | 'isDefault' | 'updatedBy'
>;

export type KopSuratInsert = typeof kopSurat.$inferInsert;
export type KopSuratInput = Omit<
	KopSuratInsert,
	'id' | 'createdAt' | 'updatedAt' | 'createdBy' | 'updatedBy' | 'isDefault' | 'status'
>;
export type KopSuratUpdateInput = Partial<
	KopSuratInput & Pick<KopSuratInsert, 'isDefault' | 'status'>
>;
