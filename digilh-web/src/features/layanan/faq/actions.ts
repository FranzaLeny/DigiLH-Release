'use server';

import { revalidateTag } from 'next/cache';

export const revalidateFaq = async (): Promise<
	ResApiAction<Record<string, unknown>, { revalidated: boolean }>
> => {
	try {
		revalidateTag('faq', 'max');
		return { error: undefined, revalidated: true };
	} catch {
		return {
			error: 'INTERNAL_SERVER_ERROR',
			message: 'Gagal merevalidasi cache FAQ',
			fieldErrors: {},
			formErrors: []
		};
	}
};
