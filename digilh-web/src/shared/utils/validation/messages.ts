export const messages = {
	array: { error: 'Harus berupa array' },
	email: { error: 'Harus berupa email' },
	empty: { error: 'Tidak boleh kosong' },
	number: { error: 'Harus berupa angka' },
	object: { error: 'Harus berupa object' },
	positive: { error: 'Harus berupa angka positif' },
	require: { error: 'Tidak boleh kosong' },
	string: { error: 'Harus berupa text' },
	url: { error: 'Harus berupa url' },
	status: { error: 'Harus berupa status' },
	enum: { error: 'Harus pilih salah satu' },
	uuid: { error: 'Harus berupa uuid' },
	isoDate: { error: 'Harus berupa tanggal' },
	isoTime: { error: 'Harus berupa waktu' },
	file: { error: 'Harus berupa file' },

	e164: { error: 'Harus berupa nomor telepon' },
	boolean: { error: 'Harus berupa boolean' },
	int32: { error: 'Harus berupa bilangan bulat' },
	nonnegative: { error: 'Tidak boleh kurang dari 0' },
	maximum: { error: 'Nilai terlalu besar' },
	maxLength: (length?: number) =>
		typeof length === 'number'
			? { error: `Terlalu panjang, maksimal ${length} karakter` }
			: { error: 'Terlalu panjang' },
	minLength: (length?: number) =>
		typeof length === 'number'
			? { error: `Terlalu pendek, minimal ${length} karakter` }
			: { error: 'Terlalu pendek' }
};
