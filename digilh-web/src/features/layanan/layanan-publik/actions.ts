'use server';

import { revalidateTag } from 'next/cache';

export const revalidateLayananPublik = async (): Promise<
	ResApiAction<Record<string, unknown>, { revalidated: boolean }>
> => {
	try {
		revalidateTag('layanan_publik', 'max');
		return { error: undefined, revalidated: true };
	} catch {
		return {
			error: 'INTERNAL_SERVER_ERROR',
			message: 'Gagal merevalidasi cache layanan publik',
			fieldErrors: {},
			formErrors: []
		};
	}
};
