import 'server-only';

import {
	DeleteObjectCommand,
	HeadObjectCommand,
	PutObjectCommand,
	S3Client,
	type S3ClientConfig
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

import {
	PRESENSI_LOG_TYPES,
	PRESIGNED_URL_EXPIRES_SECONDS,
	STORAGE_ENTITY_CONFIG
} from './constants';
import type {
	DeleteStorageFileResult,
	PresignedRequestParams,
	StorageEntity,
	StorageKeyParamsMap
} from './types';
import { cleanStorageKey, validateFileForEntity } from './utils';

const getBucket = () => process.env.NEXT_STORAGE_BUCKET;

const getS3Config = (): S3ClientConfig => ({
	region: 'auto',
	endpoint: process.env.NEXT_STORAGE_API_ENDPOINT,
	credentials: {
		accessKeyId: process.env.NEXT_STORAGE_ACCESS_KEY_ID || '',
		secretAccessKey: process.env.NEXT_STORAGE_SECRET_ACCESS_KEY || ''
	}
});

const createS3Client = () => new S3Client(getS3Config());

/**
 * Membangun object key sesuai standar BE (`digilh-api/src/modules/sistem/storage/storage.model.ts`).
 */
export const buildStorageKey = <E extends StorageEntity>(
	entity: E,
	data: StorageKeyParamsMap[E],
	fileName = crypto.randomUUID()
): string => {
	switch (entity) {
		case 'presensi': {
			const params = data as StorageKeyParamsMap['presensi'];
			const isLog = (PRESENSI_LOG_TYPES as readonly string[]).includes(params.tipePresensi);
			if (isLog) {
				return `presensi/logs/${params.userId}_${fileName}`;
			}
			return `presensi/${params.userId}_${fileName}`;
		}
		case 'profile': {
			const params = data as StorageKeyParamsMap['profile'];
			return `profile/${params.userId}_${fileName}`;
		}
		case 'berita':
			return `berita/${fileName}`;
		case 'dokumen-publik':
			return `dokumen-publik/${fileName}`;
		case 'program':
			return `program/${fileName}`;
		case 'pengaduan': {
			const params = data as StorageKeyParamsMap['pengaduan'];
			return `pengaduan/${params.jenisBukti}_${fileName}`;
		}
		case 'logo': {
			const params = data as StorageKeyParamsMap['logo'];
			return `logo/${params.skpdId}_${fileName}`;
		}
	}
};

/**
 * Validasi kepemilikan file untuk permission `storage:deleteOwned`.
 * Mendukung key flat baru (`{entity}/{userId}_{fileName}`) dan fallback key nested lama.
 */
export const isStorageKeyOwnedByUser = (key: string, userId: string): boolean => {
	const cleaned = cleanStorageKey(key);
	const segments = cleaned.split('/');
	const lastSegment = segments[segments.length - 1];
	if (!lastSegment) return false;

	if (segments[0] === 'presensi' && segments[1] === 'logs') {
		if (segments.length === 3) {
			return lastSegment.startsWith(`${userId}_`);
		}
		return segments.length >= 4 && segments[2] === userId;
	}
	if (segments.length === 2) {
		return lastSegment.startsWith(`${userId}_`);
	}
	return segments.length >= 3 && segments[1] === userId;
};

/**
 * Mengecek apakah key sesuai dengan prefix entity (termasuk kompatibilitas prefix lama `gallery/`).
 */
export const isKeyMatchingEntity = (key: string, entity: StorageEntity): boolean => {
	const cleaned = cleanStorageKey(key);
	if (cleaned.startsWith(STORAGE_ENTITY_CONFIG[entity].prefix)) {
		return true;
	}
	if (entity === 'berita' && cleaned.startsWith('gallery/berita/')) {
		return true;
	}
	if (entity === 'program' && cleaned.startsWith('gallery/program/')) {
		return true;
	}
	return false;
};

export const createR2PresignedPutUrl = async <E extends StorageEntity>(
	params: PresignedRequestParams<E>
): Promise<string | null> => {
	try {
		const bucket = getBucket();
		if (!bucket) return null;

		const validation = validateFileForEntity(params.entity, {
			type: params.contentType,
			size: params.fileSize
		});
		if (!validation.valid) return null;

		const key = buildStorageKey(params.entity, params.data);
		const client = createS3Client();

		return await getSignedUrl(
			client,
			new PutObjectCommand({ Bucket: bucket, Key: key, ContentType: params.contentType }),
			{ expiresIn: PRESIGNED_URL_EXPIRES_SECONDS }
		);
	} catch {
		return null;
	}
};

export const deleteR2Object = async (key: string): Promise<DeleteStorageFileResult> => {
	const cleanedKey = cleanStorageKey(key);
	try {
		const bucket = getBucket();
		if (!bucket) {
			return { success: false, error: 'Bucket tidak ditemukan', key: cleanedKey };
		}
		if (!cleanedKey) {
			return { success: false, error: 'Key file tidak valid', key: cleanedKey };
		}

		const client = createS3Client();
		await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: cleanedKey }));
		return { success: true, key: cleanedKey };
	} catch {
		return { success: false, error: 'Gagal menghapus file', key: cleanedKey };
	}
};

export const checkR2ObjectExists = async (key: string): Promise<boolean> => {
	const cleanedKey = cleanStorageKey(key);
	const bucket = getBucket();
	if (!bucket || !cleanedKey) return false;

	try {
		const client = createS3Client();
		await client.send(new HeadObjectCommand({ Bucket: bucket, Key: cleanedKey }));
		return true;
	} catch (error: unknown) {
		const err = error as { name?: string; $metadata?: { httpStatusCode?: number } };
		if (err.name === 'NotFound' || err.$metadata?.httpStatusCode === 404) {
			return false;
		}
		return false;
	}
};
