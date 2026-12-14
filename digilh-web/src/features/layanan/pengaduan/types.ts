export type PengaduanRow = {
	id: string;
	status: number;

	namaPelapor: string;
	emailPelapor: string;
	teleponPelapor: string;
	noWaPelapor: string | null;
	alamatPelapor: string;
	desaPelapor: string;
	kecamatanPelapor: string;
	kabupatenPelapor: string;
	provinsiPelapor: string;

	namaPenerima: string | null;
	jabatanPenerima: string | null;
	nipPenerima: string | null;

	waktuKejadian: string;
	tanggalKejadian: string;
	lokasi: string;
	latitude: string;
	longitude: string;
	buktiKejadian: string | null;
	desaPencemaran: string | null;

	sumberPencemaran: string | null;
	jenisKegiatan: string | null;
	mediaLingkungan: string;
	kecamatanPencemaran: string | null;
	kabupatenPencemaran: string | null;
	provinsiPencemaran: string | null;

	keteranganPengaduanSebelumnya: string | null;
	dampak: string;

	alamatTerlapor: string | null;
	teleponTerlapor: string | null;
	hubunganPelapor: string | null;

	harapanTindakan: string | null;

	jenisTindakan: string | null;
	waktuTindakan: string | null;
	tanggalTindakan: string | null;
	uraianTindakan: string | null;
	buktiTindakan: string | null;

	createdAt: string;
	updatedAt: string;
	createdBy: string | null;
	updatedBy: string | null;
};

export type Pengaduan = PengaduanRow & {
	createdByUser: { name: string; username: string | null } | null;
	updatedByUser: { name: string; username: string | null } | null;
};

export type PengaduanCreateInput = CreateInput<PengaduanRow>;

export type PengaduanUpdateInput = { status: number } | Partial<PengaduanCreateInput>;

export type PengaduanListItem = Pick<
	PengaduanRow,
	| 'id'
	| 'namaPelapor'
	| 'teleponPelapor'
	| 'status'
	| 'createdAt'
	| 'lokasi'
	| 'waktuKejadian'
	| 'tanggalKejadian'
	| 'dampak'
	| 'updatedAt'
>;

export type GetPengaduanParams = { page?: number; limit?: number; status?: number | number[] };
export type GetOnePengaduanParams = { email?: string };
