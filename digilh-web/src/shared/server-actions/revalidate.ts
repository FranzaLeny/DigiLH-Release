'use server';

import { revalidatePath } from 'next/cache';

export const revalidateRoot = async (): Promise<
	ResApiAction<Record<string, unknown>, { revalidated: boolean }>
> => {
	try {
		revalidatePath('/', 'layout');
		return { error: undefined, revalidated: true };
	} catch (error) {
		return {
			error: 'INTERNAL_SERVER_ERROR',
			message: error instanceof Error ? error.message : 'Gagal merevalidasi cache',
			fieldErrors: {},
			formErrors: []
		};
	}
};
