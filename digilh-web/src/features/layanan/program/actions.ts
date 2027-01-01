'use server';
import { revalidateTag } from 'next/cache';

export const revalidateProgram = async () => {
	revalidateTag('program', 'max');
};
