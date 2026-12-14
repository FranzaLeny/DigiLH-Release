'use server';

import { revalidateTag } from 'next/cache';

export const revalidateOrganisasi = async () => {
	revalidateTag('organisasi', 'max');
};
