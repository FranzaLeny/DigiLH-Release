export type StorageEntity =
	'presensi' | 'profile' | 'berita' | 'dokumen-publik' | 'program' | 'pengaduan' | 'logo';

export type TipePresensi = 'masuk' | 'pulang' | 'mulai-istirahat' | 'selesai-istirahat' | 'absen';

export type JenisBuktiPengaduan = 'laporan' | 'tindak-lanjut';

// export type AllowedFileContentType<K extends StorageEntity> = K extends 'presensi'
// 	? 'image/jpeg' | 'image/png' | 'image/webp' | 'application/pdf' | 'image/jpg'
// 	: K extends 'profile'
// 		? 'image/jpeg' | 'image/png' | 'image/webp' | 'image/jpg'
// 		: never;

type BuildeKeyParams<K extends StorageEntity> = K extends 'presensi'
	? { userId: string; tanggal: string; tipePresensi: TipePresensi; fileName: string }
	: K extends 'profile'
		? { userId: string; fileName: string }
		: K extends 'pengaduan'
			? { jenisBukti: JenisBuktiPengaduan; fileName: string }
			: K extends 'logo'
				? { skpdId: string; fileName: string }
				: { tipe: string; id: string; fileName: string };

// Konfigurasi per entity — whitelist entity yang diizinkan
export interface StorageEntityConfig<K extends StorageEntity> {
	// allowedContentTypes: AllowedFileContentType<K>[];
	maxSizeBytes: number;
	buildKey: (params: BuildeKeyParams<K>) => string;
}

export const STORAGE_ENTITIES: { [K in StorageEntity]: StorageEntityConfig<K> } = {
	presensi: {
		maxSizeBytes: 5 * 1024 * 1024, // 5MB
		// Key format: presensi/{userId}_{fileName} (absen) atau presensi/logs/{userId}_{fileName}
		buildKey: (params) => {
			if (params.tipePresensi === 'absen') {
				return `presensi/${params.userId}_${params.fileName}`;
			}
			return `presensi/logs/${params.userId}_${params.fileName}`;
		}
	},
	profile: {
		maxSizeBytes: 2 * 1024 * 1024, // 2MB
		// Key format: profile/{userId}_{fileName}
		buildKey: (params) => `profile/${params.userId}_${params.fileName}`
	},
	berita: {
		maxSizeBytes: 5 * 1024 * 1024, // 5MB
		// Key format: berita/{fileName}
		buildKey: (params) => `berita/${params.fileName}`
	},
	'dokumen-publik': {
		maxSizeBytes: 25 * 1024 * 1024, // 25MB
		// Key format: dokumen-publik/{fileName}
		buildKey: (params) => `dokumen-publik/${params.fileName}`
	},
	program: {
		maxSizeBytes: 5 * 1024 * 1024, // 5MB
		// Key format: program/{fileName}
		buildKey: (params) => `program/${params.fileName}`
	},
	pengaduan: {
		maxSizeBytes: 5 * 1024 * 1024, // 5MB
		// Key format: pengaduan/{jenisBukti}_{fileName}
		buildKey: (params) => `pengaduan/${params.jenisBukti}_${params.fileName}`
	},
	logo: {
		maxSizeBytes: 2 * 1024 * 1024, // 2MB
		// Key format: logo/{skpdId}_{fileName}
		buildKey: (params) => `logo/${params.skpdId}_${params.fileName}`
	}
	// Tambah entity baru di sini tanpa ubah kode lain
};

export interface PresignedPostInput {
	entity: StorageEntity;
	fileSize: number;
	contentType: string;
	[key: string]: unknown;
}

export type PresignedBuildKey<T extends StorageEntity> = {
	entity: T;
	contentType: string;
	fileSize: number;
} & BuildeKeyParams<T>;

export interface PresignedPostOutput {
	uploadUrl: string;
	publicUrl: string;
	key: string;
}

export interface StorageFileInfo {
	key: string;
	publicUrl: string;
	exists: boolean;
}
