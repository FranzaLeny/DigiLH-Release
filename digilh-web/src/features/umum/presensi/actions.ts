'use server';

import {
	deleteFileR2,
	presignedPutUrlR2,
	type R2PresignedPutUrlsParams
} from '@/shared/lib/aws-sdk';

export const getUploadUrlPresensi = async (
	params: Omit<R2PresignedPutUrlsParams<'presensi'>, 'entity'>
) => {
	try {
		return await presignedPutUrlR2({ ...params, entity: 'presensi' });
	} catch {
		return null;
	}
};

export const deleteFile = async (key: string) => {
	try {
		return await deleteFileR2(key);
	} catch {
		return null;
	}
};
