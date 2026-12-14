import type { LapRkaKepalaSkpd } from '@/features/perencanaan/rka-laporan/types';

export type SpjExcelSettings = LapRkaKepalaSkpd & {
	tanggalTtd: string;
	fontSize: number;
	fontFamily: string;
	marginTop: number;
	marginBottom: number;
	marginLeft: number;
	marginRight: number;
	namaDaerah: string;
	paddingVertical: number;
	paddingHorizontal: number;
	lineHeight: number;
	lokasiTtd: string;
	showPembahasan?: boolean;
	excelFormulaType?: 'sum' | 'subtotal';
};

export type SpjFlatRow = {
	id: string;
	group: number;
	level: number;
	kode: string;
	kodeSegments: string[];
	uraian: string;
	pagu: number;
	lsGaji: number[];
	lsLain: number[];
	upGuTu: number[];
	isLeaf: boolean;
	isGroup: boolean;
	isAkun: boolean;
};
