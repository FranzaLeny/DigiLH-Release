export const DEFAULT_PERNYATAAN_DANA =
	'Masih tersedianya dana dalam kegiatan sehingga perjalanan dinas dapat dilaksanakan secara efisien, efektif, akuntabel dan wajar.';

export const formatPembebananKegiatanText = (params: {
	kodeKegiatan?: string | null;
	namaKegiatan?: string | null;
	kodeSubGiat?: string | null;
	namaSubGiat?: string | null;
	pembebananKegiatan?: string | null;
}): string => {
	const { kodeKegiatan, namaKegiatan, kodeSubGiat, namaSubGiat, pembebananKegiatan } = params;
	const giatPart = [kodeKegiatan?.trim(), namaKegiatan?.trim()].filter(Boolean).join(' ');
	const subGiatPart = [kodeSubGiat?.trim(), namaSubGiat?.trim()].filter(Boolean).join(' ');

	if (giatPart || subGiatPart) {
		const parts = [
			giatPart ? `kegiatan ${giatPart}` : '',
			subGiatPart ? `sub kegiatan ${subGiatPart}` : ''
		].filter(Boolean);
		return `Dibebankan pada ${parts.join(' ')} yang telah dianggarkan dalam DPA/DPPA-SKPD.`;
	}

	if (pembebananKegiatan?.trim()) {
		return `Dibebankan pada kegiatan ${pembebananKegiatan.trim()} yang telah dianggarkan dalam DPA/DPPA-SKPD.`;
	}

	return 'Dibebankan pada DPA/DPPA-SKPD Tahun Anggaran berjalan.';
};

export const formatKodeRekeningText = (params: {
	kode?: { kodeAkun: string; kodeSubGiat: string } | null;
	kodeRekening?: string | null;
}): string => {
	const { kode, kodeRekening } = params;
	if (kode?.kodeAkun || kode?.kodeSubGiat) {
		return `Kode Rekening: ${[kode.kodeAkun?.trim(), kode.kodeSubGiat?.trim()].filter(Boolean).join('.')}`;
	}
	return `Kode Rekening: ${kodeRekening?.trim() || '-'}`;
};
