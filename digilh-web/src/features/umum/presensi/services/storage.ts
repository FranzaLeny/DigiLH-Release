import { apiPut } from '@/shared/lib/api-client';
import { cleanStorageKey } from '@/shared/utils/storage';
import { deleteFile, getUploadUrlPresensi } from '../actions';
import type { PresignedAbsenUrlInput } from '../types';

export const getPresignedUrl = async (data: PresignedAbsenUrlInput): Promise<string | null> => {
	return await getUploadUrlPresensi({
		type: data.contentType,
		data: { tanggal: data.tanggal, tipePresensi: data.type, userId: data.pegawaiId || data.userId }
	});
};

export const uploadPresensiFile = async (url: string, file: File) => {
	return await apiPut(url, file, { headers: { 'Content-Type': file.type }, credentials: 'omit' });
};

export const deletePresensiFile = async (urlOrPath: string) => {
	const key = cleanStorageKey(urlOrPath);
	return await deleteFile(key);
};
