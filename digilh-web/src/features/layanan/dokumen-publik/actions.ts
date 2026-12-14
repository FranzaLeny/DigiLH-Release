'use server';

import { revalidateTag } from 'next/cache';

export const revalidateDokumenPublik = async (): Promise<
	ResApiAction<Record<string, unknown>, { revalidated: boolean }>
> => {
	try {
		revalidateTag('dokumen_publik', 'max');
		return { error: undefined, revalidated: true };
	} catch {
		return {
			error: 'INTERNAL_SERVER_ERROR',
			message: 'Gagal merevalidasi cache dokumen publik',
			fieldErrors: {},
			formErrors: []
		};
	}
};
