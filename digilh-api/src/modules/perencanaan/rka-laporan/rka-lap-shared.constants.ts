export const DEFAULT_RKA_KEPALA_SKPD = {
	nama: 'Christianus Rimbaraya, S.E., M.M.',
	nip: '197911162006041007',
	jabatan: 'Kepala Dinas Lingkungan Hidup',
	pangkat: ''
};

export const DEFAULT_RKA_TAPD_ANGGOTA = [
	{ id: 'dummy_1', nama: 'Sahali, S.T., M.M.', nip: '197408062000121003', jabatan: 'Anggota' },
	{
		id: 'dummy_2',
		nama: 'Ferdinandus Diri Burin, S.E., M.E.',
		nip: '197511112002121010',
		jabatan: 'Sekretaris'
	},
	{ id: 'dummy_3', nama: 'Lusius Kehali, S.E.', nip: '197805062005011016', jabatan: 'Anggota' },
	{
		id: 'dummy_4',
		nama: 'Maria Amsi Nogo, S.E., M.M.',
		nip: '197810012009032007',
		jabatan: 'Anggota'
	}
];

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
		rkaSkpd.tapd?.anggota && rkaSkpd.tapd.anggota.length > 0
			? rkaSkpd.tapd.anggota
			: DEFAULT_RKA_TAPD_ANGGOTA;

	return { kepalaSkpd, anggotaTapd };
};
