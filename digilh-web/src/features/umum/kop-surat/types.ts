import type { SkpdListItem } from '../skpd/types';

export type KopSuratRow = {
	id: string;
	createdBy: string;
	skpdId: string | null;
	updatedAt: string | null;
	updatedBy: string;
	createdAt: string | null;
	status: number;
	nama: string;
	isDefault: number;
	jenis: number;
	topBaris1: string | null;
	topBaris1Style: TextStyle | null;
	topBaris2: string | null;
	topBaris2Style: TextStyle | null;
	topBaris3: string | null;
	topBaris3Style: TextStyle | null;
	topBaris4: string | null;
	topBaris4Style: TextStyle | null;
	topBaris5: string | null;
	topBaris5Style: TextStyle | null;
	topBaris6: string | null;
	topBaris6Style: TextStyle | null;
	topPemisah: boolean | null;
	topLogo1: string | null;
	topLogo1Style: LogoStyle | null;
	topLogo2: string | null;
	topLogo2Style: LogoStyle | null;
	bottomBaris1: string | null;
	bottomBaris1Style: TextStyle | null;
	bottomBaris2: string | null;
	bottomBaris2Style: TextStyle | null;
	bottomBaris3: string | null;
	bottomBaris3Style: TextStyle | null;
	bottomBaris4: string | null;
	bottomBaris4Style: TextStyle | null;
	bottomPemisah: boolean | null;
	bottomLogo1: string | null;
	bottomLogo1Style: LogoStyle | null;
	bottomLogo2: string | null;
	bottomLogo2Style: LogoStyle | null;
};

export type TextStyle = {
	fontSize: number;
	fontWeight: 'normal' | 'bold';
	textAlign: 'left' | 'center' | 'right';
	fontFamily: string;
	letterSpacing: number;
	lineHeight: number;
	textTransform: 'uppercase' | 'none';
	fontStyle: 'normal' | 'italic';
};

export type LogoStyle = {
	width: number | null;
	height: number | null;
	objectFit: 'contain' | 'cover';
};

export type KopSuratCreateInput = CreateInput<KopSuratRow, 'jenis' | 'nama'>;

export type KopSuratUpdateInput =
	| { status: number; isDefault?: number | null }
	| Partial<KopSuratCreateInput>;

export type KopSuratListItem = Pick<
	KopSuratRow,
	'id' | 'nama' | 'jenis' | 'status' | 'updatedBy' | 'isDefault'
>;

export type KopSurat = KopSuratRow & {
	createdByUser: { name: string; username: string | null };
	updatedByUser: { name: string; username: string | null };
	skpd: SkpdListItem | null;
};

export type GetKopSuratParams = {
	page?: number;
	limit?: number;
	search?: string;
	status?: number | number[];
	skpdId?: string;
	jenis?: number;
};

export type KopSuratFormOutput = KopSuratCreateInput & {
	topLogo1_file?: File | undefined;
	topLogo2_file?: File | undefined;
	bottomLogo1_file?: File | undefined;
	bottomLogo2_file?: File | undefined;
};
