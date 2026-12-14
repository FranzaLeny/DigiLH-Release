export type OrganisasiRow = {
	id: string;
	nama: string;
	singkatan?: string | null;
	deskripsi: string;
	visi: string;
	misi: string[];
	pengumuman?: string | null;
	alamatJalan: string;
	desaKel?: string | null;
	kecamatan?: string | null;
	kabupatenKota: string;
	provinsi: string;
	kodePos?: string | null;
	notelp?: string | null;
	whatsapp?: string | null;
	email?: string | null;
	logoUrl?: string | null;
	facebookUrl?: string | null;
	instagramUrl?: string | null;
	youtubeUrl?: string | null;
	twitterUrl?: string | null;
	heroBannerUrl?: string | null;
	heroTitle?: string | null;
	heroDeskripsi: string;
	latitude?: string | null;
	longitude?: string | null;
	mapUrl?: string | null;
	createdAt: string;
	updatedAt: string;
};

export type SubOrganisasiRow = {
	id: string;
	organisasiId: string;
	nama: string;
	tugas?: string | null;
	fungsi: string[];
	namaKepala?: string | null;
	imageUrl?: string | null;
	urutan: number;
	createdAt: string;
	updatedAt: string;
};

export type OrganisasiDetail = OrganisasiRow & { subOrganisasi: SubOrganisasiRow[] };

export type OrganisasiUpdateInput = Partial<
	Omit<OrganisasiRow, 'id' | 'createdAt' | 'updatedAt' | 'subOrganisasi'>
>;

export type SubOrganisasiCreateInput = {
	organisasiId?: string;
	nama: string;
	tugas?: string | null;
	fungsi?: string[];
	namaKepala?: string | null;
	imageUrl?: string | null;
	urutan?: number;
};

export type SubOrganisasiUpdateInput = Partial<SubOrganisasiCreateInput>;
