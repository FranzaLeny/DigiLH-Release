'use server';

import {
	deleteFileR2,
	presignedPutUrlR2,
	type R2PresignedPutUrlsParams
} from '@/shared/lib/aws-sdk';

export type GetUploadUrlBuktiPengaduanParams = Omit<
	R2PresignedPutUrlsParams<'pengaduan'>,
	'entity'
>;

export const getUploadUrlBuktiPengaduan = async (params: {
	types: string[];
	jenisBukti: 'laporan' | 'tindak-lanjut';
}) => {
	try {
		const presign = params.types.map(
			async (p) =>
				await presignedPutUrlR2({
					type: p,
					entity: 'pengaduan',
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
		return await Promise.all(keys.map((key) => deleteFileR2(key)));
	} catch {
		return [];
	}
};
