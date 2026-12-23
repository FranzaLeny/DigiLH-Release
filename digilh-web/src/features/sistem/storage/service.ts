import { getPermissions } from '@/features/sistem/auth/service';
import { apiPut } from '@/shared/lib/api-client';
import { ACCESS, ACTIONS, ACTIONS_PERMISSION, type StorageAction } from './constants';
import { extractKeyFromPresignedUrl } from './utils';

/**
 * Menghitung aksi storage yang diizinkan untuk role user saat ini.
 */
export const getStorageActions = ({ userRole }: { userRole?: string | null }) => {
	const permissions = getPermissions(ACCESS, userRole);
	const allowed = new Set<StorageAction>();

	for (const action of ACTIONS) {
		if (permissions.has(ACTIONS_PERMISSION[action])) {
			allowed.add(action);
		}
	}

	return allowed;
};

/**
 * [PUBLIC - SIGNED URL]
 * Mengunggah file biner langsung ke presigned PUT URL R2 (hasil dari Server Action) tanpa cookie sesi.
 */
export const uploadFileToPresignedUrl = async (uploadUrl: string, file: File): Promise<string> => {
	await apiPut(uploadUrl, file, { headers: { 'Content-Type': file.type }, credentials: 'omit' });
	return extractKeyFromPresignedUrl(uploadUrl);
};
