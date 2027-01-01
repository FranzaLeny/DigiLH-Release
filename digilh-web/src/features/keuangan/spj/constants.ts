import type { SpjExcelSettings } from './types/excel';

export const TITLES = { laporan: 'Laporan SPJ' } as const;

export const QUERY_KEYS = {
	all: ['keuangan-spj'] as const,
	list: (params?: Record<string, unknown>) => [...QUERY_KEYS.all, 'list', params] as const
};

export const DEFAULT_SPJ_SETTINGS: Omit<SpjExcelSettings, 'tanggalTtd'> = {
	fontSize: 11,
	fontFamily: 'Arial',
	marginTop: 10,
	marginBottom: 10,
	marginLeft: 15,
	marginRight: 10,
	namaDaerah: 'Kabupaten Lembata',
	paddingVertical: 3,
	paddingHorizontal: 3,
	lineHeight: 1.25,
	lokasiTtd: 'Lewoleba',
	excelFormulaType: 'sum',
	jabatanKepalaSkpd: '',
	namaKepalaSkpd: '',
	nipKepalaSkpd: '',
	pangkatKepalaSkpd: '',
	kepalaSkpdPegawaiId: ''
};
