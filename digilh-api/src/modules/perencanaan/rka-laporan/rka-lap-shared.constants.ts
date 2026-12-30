export const DEFAULT_RKA_KEPALA_SKPD = {
	nama: 'Christianus Rimbaraya, S.E., M.M.',
	nip: '197911162006041007',
	jabatan: 'Kepala Dinas Lingkungan Hidup',
	pangkat: ''
};

export interface ResolveLaporanSignaturesInput {
	kepalaSkpd?: {
		namaKepalaSkpd?: string | null;
		jabatanKepalaSkpd?: string | null;
		nipKepalaSkpd?: string | null;
		pangkatKepalaSkpd?: string | null;
	} | null;
	tapd?: {
		anggota?: Array<{ id: string; nip: string; nama: string; jabatan: string }> | null;
	} | null;
}

export const resolveLaporanSignatures = (rkaSkpd: ResolveLaporanSignaturesInput) => {
	const kepalaSkpd = rkaSkpd.kepalaSkpd?.namaKepalaSkpd
		? {
				nama: rkaSkpd.kepalaSkpd.namaKepalaSkpd,
				jabatan: rkaSkpd.kepalaSkpd.jabatanKepalaSkpd || '',
				nip: rkaSkpd.kepalaSkpd.nipKepalaSkpd || '',
				pangkat: rkaSkpd.kepalaSkpd.pangkatKepalaSkpd || ''
			}
		: DEFAULT_RKA_KEPALA_SKPD;

	const anggotaTapd =
		rkaSkpd.tapd?.anggota && rkaSkpd.tapd.anggota.length > 0 ? rkaSkpd.tapd.anggota : null;

	return { kepalaSkpd, anggotaTapd };
};
