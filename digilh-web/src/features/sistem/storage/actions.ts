'use server';

import { getServerSession } from '@/features/sistem/auth/actions';
import { getPermissions } from '@/features/sistem/auth/service';
import { ACCESS, PUBLIC_PENGADUAN_MAX_FILES } from './constants';
import {
	checkR2ObjectExists,
	createR2PresignedPutUrl,
	deleteR2Object,
	isKeyMatchingEntity,
	isStorageKeyOwnedByUser
} from './server';
import type { DeleteStorageFileResult, PresignedRequestParams, StorageEntity } from './types';
import { cleanStorageKey } from './utils';

/**
 * [PUBLIC - TANPA LOGIN]
 * Membuat presigned PUT URL khusus untuk upload bukti laporan pengaduan publik (`/lapor`).
 * Dibatasi ketat pada entity `pengaduan` dan `jenisBukti: 'laporan'`.
 */
export const getPublicPengaduanUploadUrlAction = async (
	contentTypes: string[]
): Promise<(string | null)[]> => {
	try {
		if (!Array.isArray(contentTypes) || contentTypes.length === 0) return [];
		if (contentTypes.length > PUBLIC_PENGADUAN_MAX_FILES) {
			return contentTypes.map(() => null);
		}

		const tasks = contentTypes.map((contentType) =>
			createR2PresignedPutUrl({ entity: 'pengaduan', contentType, data: { jenisBukti: 'laporan' } })
		);
		return await Promise.all(tasks);
	} catch {
		return contentTypes.map(() => null);
	}
};

/**
 * [WAJIB LOGIN]
 * Membuat presigned PUT URL untuk entity internal (memerlukan session dan permission `storage:create`).
 */
export const getStoragePresignedUrlAction = async <E extends StorageEntity>(
	params: PresignedRequestParams<E>
): Promise<string | null> => {
	try {
		const session = await getServerSession();
		if (!session?.user) return null;

		const permissions = getPermissions(ACCESS, session.user.role);
		if (!permissions.has('create')) return null;

		return await createR2PresignedPutUrl(params);
	} catch {
		return null;
	}
};

/**
 * [WAJIB LOGIN]
 * Menghapus satu file dari storage dengan validasi permission:
 * - `storage:delete` (admin): boleh menghapus file entity mana pun.
 * - `storage:deleteOwned` (pegawai): hanya boleh menghapus file miliknya sendiri (prefix `{userId}_`).
 */
export const deleteStorageFileAction = async (
	key: string,
	entity?: StorageEntity
): Promise<DeleteStorageFileResult> => {
	const cleanedKey = cleanStorageKey(key);
	try {
		const session = await getServerSession();
		if (!session?.user) {
			return { success: false, error: 'Anda harus masuk untuk menghapus file.', key: cleanedKey };
		}

		if (entity && !isKeyMatchingEntity(cleanedKey, entity)) {
			return { success: false, error: 'Prefix key file tidak sesuai entitas.', key: cleanedKey };
		}

		const permissions = getPermissions(ACCESS, session.user.role);
		const isFullDelete = permissions.has('delete');

		if (!isFullDelete) {
			if (!permissions.has('deleteOwned') || !isStorageKeyOwnedByUser(cleanedKey, session.user.id)) {
				return {
					success: false,
					error: 'Anda hanya dapat menghapus file milik Anda sendiri.',
					key: cleanedKey
				};
			}
		}

		return await deleteR2Object(cleanedKey);
	} catch {
		return { success: false, error: 'Gagal menghapus file.', key: cleanedKey };
	}
};

/**
 * [WAJIB LOGIN]
 * Menghapus beberapa file sekaligus dengan validasi sesi dan permission yang sama.
 */
export const deleteStorageFilesAction = async (
	keys: string[],
	entity?: StorageEntity
): Promise<DeleteStorageFileResult[]> => {
	try {
		return await Promise.all(keys.map((key) => deleteStorageFileAction(key, entity)));
	} catch {
		return [];
	}
};

/**
 * [WAJIB LOGIN]
 * Mengecek apakah sebuah object key tersedia di storage.
 */
export const checkStorageFileExistsAction = async (key: string): Promise<boolean> => {
	try {
		const session = await getServerSession();
		if (!session?.user) return false;
		return await checkR2ObjectExists(key);
	} catch {
		return false;
	}
};
