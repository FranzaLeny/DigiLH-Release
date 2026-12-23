'use server';

import {
	deleteStorageFilesAction,
	getStoragePresignedUrlAction
} from '@/features/sistem/storage/actions';
import type { PresignedRequestParams } from '@/features/sistem/storage/types';

export const getUploadUrlLogoKopSurat = async (
	params: Omit<PresignedRequestParams<'logo'>, 'entity' | 'contentType'> & { type: string }
) => {
	try {
		return await getStoragePresignedUrlAction({
			entity: 'logo',
			contentType: params.type,
			data: params.data
		});
	} catch {
		return null;
	}
};

export const deleteLogoKopSurat = async (keys: string[]) => {
	try {
		return await deleteStorageFilesAction(keys, 'logo');
	} catch {
		return [];
	}
};
