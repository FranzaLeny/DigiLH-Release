import { STORAGE_ENTITY_CONFIG } from './constants';
import type { StorageEntity } from './types';

/**
 * Membersihkan object key dari storage agar tidak memiliki garis miring (`/`) di awal
 * dan menghapus query parameters jika yang dimasukkan adalah presigned/full URL.
 */
export const cleanStorageKey = (keyOrUrl?: string | null): string => {
	if (!keyOrUrl) return '';

	try {
		if (keyOrUrl.startsWith('http://') || keyOrUrl.startsWith('https://')) {
			const pathname = new URL(keyOrUrl).pathname;
			return pathname.replace(/^\/+/, '');
		}
	} catch {
		// Jika parsing URL gagal, perlakukan sebagai string biasa
	}

	return keyOrUrl.replace(/^\/+/, '');
};

/**
 * Mengekstrak object key yang bersih dari presigned URL hasil upload R2.
 */
export const extractKeyFromPresignedUrl = (presignedUrl: string): string => {
	return cleanStorageKey(presignedUrl);
};

/**
 * Mengecek apakah suatu string merupakan storage key (bukan full URL http/https/blob/path absolut).
 */
export const isStorageKey = (keyOrUrl?: string | null): boolean => {
	if (!keyOrUrl) return false;
	return (
		!keyOrUrl.startsWith('blob:') &&
		!keyOrUrl.startsWith('http://') &&
		!keyOrUrl.startsWith('/') &&
		!keyOrUrl.startsWith('https://')
	);
};

/**
 * Mengonversi storage key menjadi public URL secara aman.
 * Aman digunakan baik di Client Component maupun Server Component / Server Actions.
 */
export const getStorageUrl = (keyOrUrl?: string | null, customBaseUrl?: string): string => {
	if (!keyOrUrl) return '';

	if (!isStorageKey(keyOrUrl)) {
		return keyOrUrl;
	}

	const baseUrl = customBaseUrl || process.env.NEXT_PUBLIC_STORAGE_BASE_URL;
	if (!baseUrl) return '';

	try {
		const newUrl = new URL(baseUrl);
		const cleanKey = cleanStorageKey(keyOrUrl);

		if (!cleanKey) return '';
		const basePath = newUrl.pathname.replace(/\/+$/, '');
		newUrl.pathname = `${basePath}/${cleanKey}`;
		return newUrl.href;
	} catch {
		return '';
	}
};

/**
 * Memvalidasi MIME type dan ukuran file terhadap konfigurasi entity sebelum upload.
 */
export const validateFileForEntity = (
	entity: StorageEntity,
	file: { type: string; size?: number }
): { valid: true } | { valid: false; message: string } => {
	const config = STORAGE_ENTITY_CONFIG[entity];
	if (!config) {
		return { valid: false, message: 'Entitas storage tidak dikenal.' };
	}

	if (!file.type || !config.allowedContentTypes.includes(file.type)) {
		return {
			valid: false,
			message: `Tipe file ${file.type || 'tidak diketahui'} tidak diizinkan untuk ${entity}.`
		};
	}

	if (typeof file.size === 'number' && file.size > config.maxSizeBytes) {
		const maxMb = Math.round((config.maxSizeBytes / (1024 * 1024)) * 10) / 10;
		return { valid: false, message: `Ukuran file melebihi batas maksimal ${maxMb} MB.` };
	}

	return { valid: true };
};
