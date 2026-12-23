export type StorageEntity =
	'presensi' | 'profile' | 'berita' | 'dokumen-publik' | 'program' | 'pengaduan' | 'logo';

export type TipePresensiLog = 'masuk' | 'pulang' | 'mulai-istirahat' | 'selesai-istirahat';
export type TipePresensiAbsen = 'cuti' | 'sakit' | 'libur' | 'tugas' | 'absen';
export type TipePresensi = TipePresensiLog | TipePresensiAbsen;

export type JenisBuktiPengaduan = 'laporan' | 'tindak-lanjut';

export type StorageEntityConfig = {
	allowedContentTypes: readonly string[];
	maxSizeBytes: number;
	prefix: string;
	requiresAuthForUpload: boolean;
	requiresOwnershipCheck: boolean;
};

export type StorageKeyParamsMap = {
	presensi: { userId: string; tanggal: string; tipePresensi: TipePresensi };
	profile: { userId: string };
	berita: { tipe?: string; id?: string };
	'dokumen-publik': { tipe?: string; id?: string };
	program: { tipe?: string; id?: string };
	pengaduan: { jenisBukti: JenisBuktiPengaduan };
	logo: { skpdId: string };
};

export type PresignedRequestParams<E extends StorageEntity> = {
	entity: E;
	contentType: string;
	fileSize?: number;
	data: StorageKeyParamsMap[E];
};

export type PresignedUploadOutput = { uploadUrl: string; publicUrl: string; key: string };

export type StorageFileInfo = { key: string; publicUrl: string; exists: boolean };

export type DeleteStorageFileResult = { success: boolean; key: string; error?: string };
