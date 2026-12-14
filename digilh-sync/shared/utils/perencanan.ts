export const replaceKodeBidur = (kode: string, kodeBidur: string) => {
	if (!kode) return '';
	if (kode.startsWith(kodeBidur)) {
		return kode;
	}
	return kodeBidur + kode.slice(kodeBidur.length);
};

export const koefisienToVolume = (text: string): number => {
	const numbers = text.match(/\d+(?:\.\d+)?/g)?.map(Number) ?? [];
	return numbers.reduce((acc, value) => acc * value, 1);
};

export const roundPrecision = (value: number, precision = 5): number => {
	const text = value.toString();
	const decimal = text.split('.')[1];

	if (!decimal || decimal.length <= precision) {
		return value;
	}

	return Number(value.toFixed(precision));
};

type VolMurniParams = { total: number; harga: number; koefisien: string; precision?: number };
type VolPerubahanParams = { total: number; harga: number; volume: number; pajak: number };

export const getVolumeMurni = (murni: VolMurniParams, perubahan: VolPerubahanParams) => {
	const { total, harga, koefisien, precision = 4 } = murni;
	let isValid = true;
	let pajak = 0;
	if (!harga || !total) {
		return { volume: 0, pajak, isValid };
	}
	if (perubahan) {
		const isSameHarga = harga === perubahan.harga;
		const isSameTotal = total === perubahan.total;
		if (isSameHarga && isSameTotal) {
			return { volume: perubahan.volume, pajak: perubahan.pajak, isValid };
		}
	}

	let volume = koefisienToVolume(koefisien);
	const totalByKoefisien = volume * harga;
	if (totalByKoefisien !== total) {
		const nilaiPajak = (volume * 11 * harga) / 100;
		const nilaiTotal = nilaiPajak + totalByKoefisien;
		// Jika selsisih tersebut adalah pajak
		if (Math.abs(total - nilaiTotal) >= 0.0001) {
			pajak = 11;
		} else {
			volume = total / harga;
			isValid = false;
		}

		// const subtotal = pajak > 0 ? total / (1 + pajak / 100) : total;
		// volume = subtotal / harga;
	}

	const decimal = volume.toString().split('.')[1];

	if (!decimal || decimal.length <= precision) {
		return { volume, pajak: 0, isValid };
	}

	return { volume: Number(volume.toFixed(precision)), pajak: 0, isValid };
};
