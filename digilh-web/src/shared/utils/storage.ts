/**
 * Membersihkan object key dari storage agar tidak memiliki garis miring (`/`) di awal
 * dan menghapus query parameters jika yang dimasukkan adalah presigned/full URL.
 *
 * Contoh:
 * - `"/profile/user123/avatar.webp"` -> `"profile/user123/avatar.webp"`
 * - `"profile/user123/avatar.webp"` -> `"profile/user123/avatar.webp"`
 * - `"https://r2.dev/profile/user123/avatar.webp?X-Amz=..."` -> `"profile/user123/avatar.webp"`
 */
export const cleanStorageKey = (keyOrUrl?: string | null): string => {
	if (!keyOrUrl) return '';

	try {
		if (keyOrUrl.startsWith('http://') || keyOrUrl.startsWith('https://')) {
			const pathname = new URL(keyOrUrl).pathname;
			return pathname.replace(/^\/+/, '');
		}
	} catch {
		// Jika parsing URL gagal, perlakukan sebagai string biasa
	}

	return keyOrUrl.replace(/^\/+/, '');
};

/**
 * Mengekstrak object key yang bersih dari presigned URL hasil upload R2.
 */
export const extractKeyFromPresignedUrl = (presignedUrl: string): string => {
	return cleanStorageKey(presignedUrl);
};

/**
 * Mengonversi storage key menjadi public URL secara aman.
 * Dapat digunakan baik di Client Component maupun Server Component / Server Actions.
 *
 * Contoh:
 * - `"profile/user123/avatar.webp"` -> `"https://pub-xxx.r2.dev/profile/user123/avatar.webp"`
 * - `"https://example.com/image.png"` -> `"https://example.com/image.png"`
 * - `"blob:http://..."` -> `"blob:http://..."`
 */
export const getStorageUrl = (keyOrUrl?: string | null, customBaseUrl?: string): string => {
	if (!keyOrUrl) return '';

	if (!isStorageKey(keyOrUrl)) {
		return keyOrUrl;
	}

	const baseUrl = customBaseUrl || process.env.NEXT_PUBLIC_STORAGE_BASE_URL;
	if (!baseUrl) return '';

	try {
		const newUrl = new URL(baseUrl);

		const cleanKey = cleanStorageKey(keyOrUrl);

		if (!cleanKey) return '';
		// gabungkan pathname tanpa duplikasi slash
		const basePath = newUrl.pathname.replace(/\/+$/, '');
		newUrl.pathname = `${basePath}/${cleanKey}`;
		return newUrl.href;
	} catch {
		return '';
	}
};

/**
 * Mengecek apakah suatu string merupakan storage key (bukan full URL http/https/blob).
 */
export const isStorageKey = (keyOrUrl?: string | null): boolean => {
	if (!keyOrUrl) return false;
	return (
		!keyOrUrl.startsWith('blob:') &&
		!keyOrUrl.startsWith('http://') &&
		!keyOrUrl.startsWith('/') &&
		!keyOrUrl.startsWith('https://')
	);
};
