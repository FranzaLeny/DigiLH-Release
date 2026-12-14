'use server';

import {
	DeleteObjectCommand,
	PutObjectCommand,
	S3Client,
	type S3ClientConfig
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const BUCKET = process.env.NEXT_STORAGE_BUCKET;
const s3config: S3ClientConfig = {
	region: 'auto',
	endpoint: process.env.NEXT_STORAGE_API_ENDPOINT,
	credentials: {
		accessKeyId: process.env.NEXT_STORAGE_ACCESS_KEY_ID || '',
		secretAccessKey: process.env.NEXT_STORAGE_SECRET_ACCESS_KEY || ''
	}
};

export const deleteFileR2 = async (key: string) => {
	try {
		if (!BUCKET) {
			return { success: false, error: 'Bucket tidak ditemukan', key };
		}
		const clientR2 = new S3Client(s3config);
		await clientR2.send(new DeleteObjectCommand({ Bucket: BUCKET, Key: key }));
		return { success: true, key };
	} catch {
		return { success: false, error: 'Gagal menghapus file', key };
	}
};

type StorageEntity = 'presensi' | 'profile' | 'pengaduan' | 'logo' | 'gallery';

type TipePresensi = 'cuti' | 'sakit' | 'libur' | 'tugas';

// type BuildKeyParams<K extends StorageEntity> = K extends 'presensi'
// 	?
// 	: K extends 'profile'
// 		? { userId: string }
// 		: K extends 'pengaduan'
// 			? { type: 'laporan' | 'tindak-lanjut' }
// 			: never;
type BuildKeyParams<K extends StorageEntity> = {
	presensi: { userId: string; tanggal: string; tipePresensi: TipePresensi };
	profile: { userId: string };
	pengaduan: { jenisBukti: 'laporan' | 'tindak-lanjut' };
	logo: { skpdId: string };
	gallery: { tipe: 'program' | 'berita' };
}[K];

// Konfigurasi per entity — whitelist entity yang diizinkan
type StorageEntityConfig<K extends StorageEntity> = {
	allowedContentTypes: string[];
	// maxSizeBytes: number;
	buildKey: (params: { fileName: string } & BuildKeyParams<K>) => string;
};

const allowedImageContentType = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

const allowedPdfContentType = ['application/pdf'];

const STORAGE_ENTITIES: { [K in StorageEntity]: StorageEntityConfig<K> } = {
	presensi: {
		// maxSizeBytes: 5 * 1024 * 1024, // 5MB
		allowedContentTypes: [...allowedImageContentType, ...allowedPdfContentType],
		buildKey: (params) =>
			`presensi/${params.userId}/${params.tanggal}/${params.tipePresensi}/${params.fileName}`
	},
	profile: {
		// maxSizeBytes: 2 * 1024 * 1024, // 2MB
		allowedContentTypes: [...allowedImageContentType],
		buildKey: (params) => `profile/${params.userId}/${params.fileName}`
	},
	pengaduan: {
		// maxSizeBytes: 2 * 1024 * 1024, // 2MB
		allowedContentTypes: [...allowedImageContentType, ...allowedPdfContentType],
		buildKey: (params) => `pengaduan/${params.jenisBukti}/${params.fileName}`
	},
	logo: {
		// maxSizeBytes: 2 * 1024 * 1024, // 2MB
		allowedContentTypes: [...allowedImageContentType],
		buildKey: (params) => `logo/${params.skpdId}/${params.fileName}`
	},
	gallery: {
		allowedContentTypes: allowedImageContentType,
		buildKey: (params) => `gallery/${params.tipe}/${params.fileName}`
	}
	// Tambah entity baru di sini tanpa ubah kode lain
};

export type R2PresignedPutUrlsParams<E extends StorageEntity> = {
	type: string;
	entity: E;
	data: BuildKeyParams<E>;
};

export const presignedPutUrlR2 = async <E extends StorageEntity>(
	params: R2PresignedPutUrlsParams<E>
) => {
	try {
		if (!BUCKET) {
			return null;
		}
		const { data, entity, type } = params;
		const config = STORAGE_ENTITIES[entity];
		if (!type || !config.allowedContentTypes.includes(type)) return null;

		const id = crypto.randomUUID();

		const key = config.buildKey({ ...data, fileName: id });

		const clientR2 = new S3Client(s3config);
		return await getSignedUrl(
			clientR2,
			new PutObjectCommand({ Bucket: BUCKET, Key: key, ContentType: type }),
			{ expiresIn: 2 * 60 }
		);
	} catch {
		return null;
	}
};
