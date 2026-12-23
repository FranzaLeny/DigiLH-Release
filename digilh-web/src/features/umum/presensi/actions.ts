'use server';

import {
	deleteStorageFileAction,
	getStoragePresignedUrlAction
} from '@/features/sistem/storage/actions';
import type { PresignedRequestParams } from '@/features/sistem/storage/types';

export const getUploadUrlPresensi = async (
	params: Omit<PresignedRequestParams<'presensi'>, 'entity' | 'contentType'> & { type: string }
) => {
	try {
		return await getStoragePresignedUrlAction({
			entity: 'presensi',
			contentType: params.type,
			data: params.data
		});
	} catch {
		return null;
	}
};

export const deleteFile = async (key: string) => {
	try {
		return await deleteStorageFileAction(key, 'presensi');
	} catch {
		return null;
	}
};
