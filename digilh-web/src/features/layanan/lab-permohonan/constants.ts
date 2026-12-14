import type { Route } from 'next';

import type { Statement } from '@/features/sistem/auth/auth-access';
import { STATUS } from '@/shared/constants/status';
import { formatPlainDate } from '@/shared/utils/date';
import type { JenisPemohon, LabPermohonanCreateInput } from './types';

export const API_PATH = '/layanan/lab/permohonan';
export const PATHNAME: Route = '/layanan/lab/permohonan';

export const ACCESS = 'lab_permohonan' as const;
export type AccessPermission = Statement<typeof ACCESS>;

export const ACTIONS = ['list', 'view', 'create', 'edit', 'delete'] as const;
export type LabPermohonanAction = (typeof ACTIONS)[number];

export const ACTIONS_PERMISSION: Record<LabPermohonanAction, AccessPermission> = {
	list: 'list',
	view: 'get',
	create: 'create',
	edit: 'update',
	delete: 'delete'
};

export const DISABLED_ACTIONS: Partial<Record<number, LabPermohonanAction[]>> = {
	[STATUS.FINALIZED]: ['edit', 'delete']
};

export const TITLE = 'Permohonan Uji Laboratorium';

export const TITLES: Record<LabPermohonanAction, string> = {
	list: 'Permohonan Uji & Retribusi Lab',
	create: 'Tambah Permohonan Uji',
	edit: 'Ubah Permohonan Uji',
	view: 'Detail Permohonan Uji & Rincian Retribusi',
	delete: 'Hapus Permohonan Uji'
};

export const QUERY_KEYS = {
	all: ['lab-permohonan'] as const,
	list: () => [...QUERY_KEYS.all, 'list'] as const,
	detail: (id: string) => [...QUERY_KEYS.all, 'detail', id] as const
} as const;

export const JENIS_PEMOHON_VALUES: [JenisPemohon, ...JenisPemohon[]] = [
	'internal_dinas',
	'pihak_ketiga'
];

export const JENIS_PEMOHON_OPTIONS: { value: JenisPemohon; label: string }[] = [
	{ value: 'pihak_ketiga', label: 'Pihak Ketiga (Perusahaan / RS / Masyarakat)' },
	{ value: 'internal_dinas', label: 'Internal Dinas (DLH Kab. Lembata)' }
];

export const JENIS_PEMOHON_LABELS: Record<JenisPemohon, string> = {
	pihak_ketiga: 'Pihak Ketiga',
	internal_dinas: 'Internal Dinas'
};

export const STATUS_VALUES = [STATUS.DRAFT, STATUS.ACCEPTED, STATUS.ACTIVE, STATUS.FINALIZED];

export const STATUS_LAB_PERMOHONAN: Record<
	number,
	{ title: string; variant: 'default' | 'secondary' | 'outline' | 'destructive' }
> = {
	[STATUS.DRAFT]: { title: 'Draft', variant: 'outline' },
	[STATUS.ACCEPTED]: { title: 'Diterima', variant: 'secondary' },
	[STATUS.ACTIVE]: { title: 'Aktif / Diproses', variant: 'default' },
	[STATUS.FINALIZED]: { title: 'Selesai', variant: 'default' }
};

export const INITIAL_DEFAULT_VALUES: LabPermohonanCreateInput = {
	jenis: 'pihak_ketiga',
	tanggal: formatPlainDate(new Date()),
	namaPemohon: '',
	kontakPemohon: '',
	alamatPemohon: '',
	titikPantauId: null,
	namaLokasi: '',
	alamatLokasi: '',
	latitude: null,
	longitude: null,
	catatan: '',
	parameter: []
};

export const formatNomorPermohonan = (item?: {
	nomorUrut?: number;
	tanggal?: string;
	tahun?: number;
	nomor?: string;
}): string => {
	if (!item) return '-';
	if (item.nomor) return item.nomor;
	if (item.nomorUrut === undefined || item.nomorUrut === null) return '-';

	if (item.tanggal) {
		const d = new Date(item.tanggal);
		if (!Number.isNaN(d.getTime())) {
			const cleanStr = new Intl.DateTimeFormat('id-ID', {
				day: '2-digit',
				month: '2-digit',
				year: '2-digit'
			})
				.format(d)
				.replace(/\D/g, '');
			const formattedUrut = String(item.nomorUrut).padStart(3, '0');
			return [cleanStr.slice(0, 3), formattedUrut, cleanStr.slice(3, 6)].join(' ');
		}
	}

	return `${String(item.nomorUrut).padStart(3, '0')}/${item.tahun ?? ''}`;
};
