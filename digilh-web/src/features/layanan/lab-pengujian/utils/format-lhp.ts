import { formatLongDate } from '@/shared/utils/date';
import type { LabPengujianDetailData } from '../types';

export const formatLhpNomor = (
	data: Pick<LabPengujianDetailData, 'nomor' | 'nomorTemplate'> & {
		penomoran?: { kode?: string | null; template?: string | null } | null;
	}
): string => {
	if (data.nomor?.trim()) return data.nomor.trim();
	const template = data.nomorTemplate || data.penomoran?.template || data.penomoran?.kode || '';
	if (template.includes('{nomor}')) {
		return template.replace(/\{nomor\}/gi, '........');
	}
	if (template.trim()) return template.trim();
	return '     ';
};

export const formatLhpNilaiHasil = (hasil: string | null | undefined): string => {
	if (hasil === null || hasil === undefined || hasil.trim() === '') {
		return '-';
	}
	const trimmed = hasil.trim();
	// Replace decimal dot in numeric values with comma (e.g. 3.2 -> 3,2)
	return trimmed.replace(/(\d+)\.(\d+)/g, '$1,$2');
};

export const formatLhpBakuMutu = (bakuMutu: string | null | undefined): string => {
	if (bakuMutu === null || bakuMutu === undefined || bakuMutu.trim() === '') {
		return '-';
	}
	const trimmed = bakuMutu.trim();
	return trimmed.replace(/(\d+)\.(\d+)/g, '$1,$2');
};

export const formatLhpKeterangan = (
	keterangan: string | null | undefined,
	rasioCiLij: string | null | undefined
): string => {
	if (keterangan && keterangan.trim() !== '') {
		return keterangan.trim();
	}
	if (rasioCiLij !== null && rasioCiLij !== undefined && rasioCiLij.trim() !== '') {
		const num = Number(rasioCiLij);
		if (!Number.isNaN(num)) {
			return num <= 1.0 ? 'Baik' : 'Tidak Memenuhi baku mutu';
		}
	}
	return '-';
};

export const getLhpIdentityPoints = (data: LabPengujianDetailData) => {
	const paramCountText = data.parameterPengujian?.trim()
		? data.parameterPengujian.trim()
		: `${data.detail?.length ?? 0} Parameter`;

	return [
		{
			no: '1.',
			label: 'Tanggal Pengambilan Sampel',
			value: formatLongDate(data.tanggalSampling) || '-'
		},
		{ no: '2.', label: 'Jenis Contoh', value: data.jenisContoh || '-' },
		{ no: '3.', label: 'Lokasi contoh', value: data.namaLokasi || '-' },
		{ no: '4.', label: 'Kondisi Contoh', value: data.kondisiContoh || '-' },
		{ no: '5.', label: 'Parameter Pengujian', value: paramCountText },
		{ no: '6.', label: 'Metode pengujian', value: data.metodePengujian || '-' },
		{ no: '7.', label: 'Metode Pengambilan Contoh', value: data.metodeSampling || '-' },
		{ no: '8.', label: 'Persyaratan Kesesuaian', value: data.persyaratanKesesuaian || '-' },
		{ no: '9.', label: 'Hasil Pengujian', value: '' }
	];
};
