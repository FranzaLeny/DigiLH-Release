import type { Project, Statement } from '@/features/sistem/auth/auth-access';
import type { StorageEntity, StorageEntityConfig } from './types';

export const ACCESS: Project = 'storage';

export const ACTIONS = ['create', 'delete', 'deleteOwned'] as const;
export type StorageAction = (typeof ACTIONS)[number];

export const ACTIONS_PERMISSION: Record<StorageAction, Statement<'storage'>> = {
	create: 'create',
	delete: 'delete',
	deleteOwned: 'deleteOwned'
};

export const QUERY_KEYS = {
	all: ['storage'] as const,
	exists: (entity: StorageEntity, key: string) =>
		[...QUERY_KEYS.all, 'exists', entity, key] as const,
	preview: (entity: StorageEntity, key: string) =>
		[...QUERY_KEYS.all, 'preview', entity, key] as const
};

export const ALLOWED_IMAGE_CONTENT_TYPES = [
	'image/jpeg',
	'image/png',
	'image/webp',
	'image/gif'
] as const;

export const ALLOWED_PDF_CONTENT_TYPES = ['application/pdf'] as const;

export const ALLOWED_STORAGE_ENTITIES: readonly StorageEntity[] = [
	'presensi',
	'profile',
	'berita',
	'dokumen-publik',
	'program',
	'pengaduan',
	'logo'
] as const;

export const PRESENSI_LOG_TYPES = [
	'masuk',
	'pulang',
	'mulai-istirahat',
	'selesai-istirahat'
] as const;

export const STORAGE_ENTITY_CONFIG: Record<StorageEntity, StorageEntityConfig> = {
	presensi: {
		allowedContentTypes: [...ALLOWED_IMAGE_CONTENT_TYPES, ...ALLOWED_PDF_CONTENT_TYPES],
		maxSizeBytes: 5 * 1024 * 1024,
		prefix: 'presensi/',
		requiresAuthForUpload: true,
		requiresOwnershipCheck: true
	},
	profile: {
		allowedContentTypes: [...ALLOWED_IMAGE_CONTENT_TYPES],
		maxSizeBytes: 2 * 1024 * 1024,
		prefix: 'profile/',
		requiresAuthForUpload: true,
		requiresOwnershipCheck: true
	},
	berita: {
		allowedContentTypes: [...ALLOWED_IMAGE_CONTENT_TYPES, ...ALLOWED_PDF_CONTENT_TYPES],
		maxSizeBytes: 5 * 1024 * 1024,
		prefix: 'berita/',
		requiresAuthForUpload: true,
		requiresOwnershipCheck: false
	},
	'dokumen-publik': {
		allowedContentTypes: [...ALLOWED_IMAGE_CONTENT_TYPES, ...ALLOWED_PDF_CONTENT_TYPES],
		maxSizeBytes: 25 * 1024 * 1024,
		prefix: 'dokumen-publik/',
		requiresAuthForUpload: true,
		requiresOwnershipCheck: false
	},
	program: {
		allowedContentTypes: [...ALLOWED_IMAGE_CONTENT_TYPES, ...ALLOWED_PDF_CONTENT_TYPES],
		maxSizeBytes: 5 * 1024 * 1024,
		prefix: 'program/',
		requiresAuthForUpload: true,
		requiresOwnershipCheck: false
	},
	pengaduan: {
		allowedContentTypes: [...ALLOWED_IMAGE_CONTENT_TYPES, ...ALLOWED_PDF_CONTENT_TYPES],
		maxSizeBytes: 5 * 1024 * 1024,
		prefix: 'pengaduan/',
		requiresAuthForUpload: false,
		requiresOwnershipCheck: false
	},
	logo: {
		allowedContentTypes: [...ALLOWED_IMAGE_CONTENT_TYPES],
		maxSizeBytes: 2 * 1024 * 1024,
		prefix: 'logo/',
		requiresAuthForUpload: true,
		requiresOwnershipCheck: false
	}
};

export const PUBLIC_PENGADUAN_MAX_FILES = 10;
export const PRESIGNED_URL_EXPIRES_SECONDS = 300;
