'use server';

import {
	deleteFileR2,
	presignedPutUrlR2,
	type R2PresignedPutUrlsParams
} from '@/shared/lib/aws-sdk';

export const getUploadUrlLogoKopSurat = async (
	params: Omit<R2PresignedPutUrlsParams<'logo'>, 'entity'>
) => {
	try {
		return await presignedPutUrlR2({ entity: 'logo', ...params });
	} catch {
		return null;
	}
};

export const deleteLogoKopSurat = async (keys: string[]) => {
	try {
		return await Promise.all(keys.map((key) => deleteFileR2(key)));
	} catch {
		return [];
	}
};
