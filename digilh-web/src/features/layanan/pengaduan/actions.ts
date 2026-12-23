'use server';

import {
	deleteStorageFilesAction,
	getPublicPengaduanUploadUrlAction,
	getStoragePresignedUrlAction
} from '@/features/sistem/storage/actions';
import type { JenisBuktiPengaduan, PresignedRequestParams } from '@/features/sistem/storage/types';

export type GetUploadUrlBuktiPengaduanParams = Omit<PresignedRequestParams<'pengaduan'>, 'entity'>;

export const getUploadUrlBuktiPengaduan = async (params: {
	types: string[];
	jenisBukti: JenisBuktiPengaduan;
}) => {
	try {
		if (params.jenisBukti === 'laporan') {
			return await getPublicPengaduanUploadUrlAction(params.types);
		}
		const presign = params.types.map((contentType) =>
			getStoragePresignedUrlAction({
				entity: 'pengaduan',
				contentType,
				data: { jenisBukti: params.jenisBukti }
			})
		);
		return await Promise.all(presign);
	} catch {
		return params.types.map(() => null);
	}
};

export const deleteBuktiPengaduan = async (keys: string[]) => {
	try {
		return await deleteStorageFilesAction(keys, 'pengaduan');
	} catch {
		return [];
	}
};
