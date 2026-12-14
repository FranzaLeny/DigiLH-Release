'use server';

import { revalidateTag } from 'next/cache';

export const revalidateKinerja = async (): Promise<
	ResApiAction<Record<string, unknown>, { revalidated: boolean }>
> => {
	try {
		revalidateTag('kinerja', 'max');
		return { error: undefined, revalidated: true };
	} catch {
		return {
			error: 'INTERNAL_SERVER_ERROR',
			message: 'Gagal merevalidasi cache kinerja',
			fieldErrors: {},
			formErrors: []
		};
	}
};
