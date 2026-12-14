import type { Route } from 'next';

import type { Statement } from '@/features/sistem/auth/auth-access';
import { STATUS } from '@/shared/constants/status';
import type { LogoStyle, TextStyle } from './types';

export const API_PATH = '/umum/kop-surat';

export const QUERY_KEYS = {
	all: ['kop-surat'] as const,
	list: () => [...QUERY_KEYS.all, 'list'] as const,
	detail: (id: string, skpdId?: string) => [...QUERY_KEYS.all, 'detail', id, skpdId] as const
};

export const STATUS_KOP_SURAT = [STATUS.DRAFT, STATUS.INACTIVE, STATUS.ACTIVE, STATUS.ARCHIVED];

export const ACTIONS = [
	'create',
	'edit',
	'copy',
	'delete',
	'view',
	'list',
	'activate',
	'deactivate',
	'setDefault',
	'draft',
	'archive'
] as const;

export type KopSuratAction = (typeof ACTIONS)[number];

export type AccessPermission = Statement<'kop_surat'>;

export const ACTIONS_PERMISSION: Record<KopSuratAction, AccessPermission> = {
	delete: 'delete',
	edit: 'update',
	view: 'get',
	create: 'create',
	copy: 'create',
	list: 'list',
	activate: 'update',
	deactivate: 'update',
	setDefault: 'update',
	draft: 'update',
	archive: 'update'
};

export const ACCESS = 'kop_surat';

export const DISABLED_ACTIONS: Partial<Record<number, KopSuratAction[]>> = {
	[STATUS.DRAFT]: ['deactivate', 'draft'],
	[STATUS.INACTIVE]: ['deactivate'],
	[STATUS.ACTIVE]: ['activate', 'edit', 'delete'],
	[STATUS.ARCHIVED]: ['archive', 'edit', 'delete']
};

export const TITLES: Record<KopSuratAction | 'confirm', string> = {
	delete: 'Hapus Kop Surat',
	edit: 'Ubah Kop Surat',
	copy: 'Salin Kop Surat',
	view: 'Lihat Kop Surat',
	create: 'Tambah Kop Surat',
	list: 'Kop Surat',
	activate: 'Aktifkan Kop Surat',
	deactivate: 'Nonaktifkan Kop Surat',
	setDefault: 'Jadikan Default Kop Surat',
	draft: 'Draftkan Kop Surat',
	archive: 'Arsipkan Kop Surat',
	confirm: 'Konfirmasi Kop Surat'
};

export const PATHNAME: Route = '/umum/kop-surat';

export const ITEMS_JENIS_KOP = [
	{ label: 'Kop Surat Dinas', value: 1 },
	{ label: 'Kop Surat Garuda', value: 2 }
];

export const DEFAULT_TEXT_STYLE: TextStyle = {
	textAlign: 'center',
	fontWeight: 'normal',
	fontSize: 10,
	fontFamily: 'Arial',
	textTransform: 'none',
	letterSpacing: 0,
	fontStyle: 'normal',
	lineHeight: 1.2
};

const DEFAULT_LOGO_STYLE: LogoStyle = { height: 2, width: 2, objectFit: 'contain' };

export const DEFAULT_KOP_LOGO_URL = '/images/logo/app-logo.webp';
export const DEFAULT_KOP_LOGO_GARUDA = '/images/logo/garuda.png';

export const INITIAL_DEFAULT_VALUES = {
	nama: '',
	skpdId: null,
	bottomLogo1_file: null,
	bottomLogo2_file: null,
	topLogo1_file: null,
	topLogo2_file: null,
	jenis: 1,
	topBaris1: 'PEMERINTAH KABUPATEN LEMBATA',
	topBaris1Style: {
		textAlign: 'center',
		fontWeight: 'bold',
		fontSize: 12,
		fontFamily: 'Arial',
		textTransform: 'uppercase',
		lineHeight: 1.2,
		letterSpacing: 0,
		fontStyle: 'normal'
	},
	topBaris2: 'DINAS LINGKUNGAN HIDUP',
	topBaris2Style: {
		textAlign: 'center',
		fontWeight: 'bold',
		fontSize: 15,
		fontFamily: 'Arial',
		textTransform: 'uppercase',
		letterSpacing: 0,
		fontStyle: 'normal',
		lineHeight: 1.2
	},
	topBaris3: 'Jl. Trans Trans Atadei  - Lewoleba, Nubatukan, Lembata, Nusa Tenggara Timur',
	topBaris3Style: DEFAULT_TEXT_STYLE,
	topBaris4: 'Telp  (0383)  2343335 - Laman : dlh.lembata.site',
	topBaris4Style: DEFAULT_TEXT_STYLE,
	topBaris5: 'Pos-el: dinaslingkunganhidup2016@gmail.com',
	topBaris5Style: DEFAULT_TEXT_STYLE,

	topPemisah: true,
	topLogo1: null,
	topLogo1Style: { width: 2, height: 2, objectFit: 'contain' },
	bottomBaris1: null,
	bottomBaris1Style: DEFAULT_TEXT_STYLE,
	bottomBaris2: null,
	bottomBaris2Style: DEFAULT_TEXT_STYLE,
	bottomBaris3: null,
	bottomBaris3Style: DEFAULT_TEXT_STYLE,
	bottomBaris4: null,
	bottomBaris4Style: DEFAULT_TEXT_STYLE,

	bottomPemisah: false,
	bottomLogo1: null,
	bottomLogo1Style: DEFAULT_LOGO_STYLE,
	bottomLogo2: null,
	bottomLogo2Style: DEFAULT_LOGO_STYLE,
	topLogo2: null,
	topLogo2Style: DEFAULT_LOGO_STYLE
} as const;

export const INITIAL_GARUDA_VALUES = {
	jenis: 2,
	topPemisah: false,
	topBaris1: 'KABUPATEN LEMBATA',
	topBaris1Style: {
		textAlign: 'center',
		fontWeight: 'bold',
		fontSize: 14,
		fontFamily: 'Arial',
		textTransform: 'uppercase',
		lineHeight: 1.2,
		letterSpacing: 0,
		fontStyle: 'normal'
	},
	topLogo1: null,
	topLogo1Style: { width: 2, height: 2, objectFit: 'contain' },
	bottomBaris1: 'Jalan: Trans Lembata Nomor: 1 Lewoleba Nubatukan Provinsi Nusa Tenggara Timur',
	bottomBaris1Style: DEFAULT_TEXT_STYLE,
	bottomBaris2: 'Telp.(0383) 2343335 Laman: www.site.lembatakab.go.id',
	bottomBaris2Style: DEFAULT_TEXT_STYLE,
	bottomBaris3: 'Pos-el: setda@lembatakab.go.id',
	bottomBaris3Style: DEFAULT_TEXT_STYLE,
	nama: '',
	skpdId: null,
	bottomLogo1_file: null,
	bottomLogo2_file: null,
	topLogo1_file: null,
	topLogo2_file: null,
	bottomBaris4: null,
	bottomBaris4Style: DEFAULT_TEXT_STYLE,
	bottomPemisah: false,
	bottomLogo1: null,
	bottomLogo1Style: DEFAULT_LOGO_STYLE,
	bottomLogo2: null,
	bottomLogo2Style: DEFAULT_LOGO_STYLE,
	topLogo2: null,
	topLogo2Style: DEFAULT_LOGO_STYLE,
	topBaris2: null,
	topBaris2Style: DEFAULT_TEXT_STYLE,
	topBaris3: null,
	topBaris3Style: DEFAULT_TEXT_STYLE,
	topBaris4: null,
	topBaris4Style: DEFAULT_TEXT_STYLE,
	topBaris5: null,
	topBaris5Style: DEFAULT_TEXT_STYLE
} as const;

export const FILE_FIELDS = ['topLogo1', 'topLogo2', 'bottomLogo1', 'bottomLogo2'] as const;

export const FIELDS_WITH_STYLE = [
	...FILE_FIELDS,
	'topBaris1',
	'topBaris2',
	'topBaris3',
	'topBaris4',
	'topBaris5',
	'bottomBaris1',
	'bottomBaris2',
	'bottomBaris3',
	'bottomBaris4'
] as const;
