'use server';

import {
	deleteFileR2,
	presignedPutUrlR2,
	type R2PresignedPutUrlsParams
} from '@/shared/lib/aws-sdk';

export type GetUploadUrlBuktiPengaduanParams = Omit<R2PresignedPutUrlsParams<'gallery'>, 'entity'>;

export const getGalleryUploadUrl = async ({
	fileType,
	jenis
}: {
	fileType: string;
	jenis: GetUploadUrlBuktiPengaduanParams['data']['tipe'];
}) => {
	try {
		await presignedPutUrlR2({ type: fileType, entity: 'gallery', data: { tipe: jenis } });
	} catch {
		return null;
	}
};

export const deleteGallery = async (keys: string[]) => {
	try {
		return await Promise.all(keys.map((key) => deleteFileR2(key)));
	} catch {
		return [];
	}
};
