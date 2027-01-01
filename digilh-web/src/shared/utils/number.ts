export const romanize = (num: number | string) => {
	const numeric = Number(num);
	if (Number.isNaN(numeric) || !Number.isFinite(numeric) || numeric <= 0) {
		return Number.isNaN(numeric) ? NaN : '';
	}
	const digits = String(Math.floor(numeric)).split('');
	const key = [
		'',
		'C',
		'CC',
		'CCC',
		'CD',
		'D',
		'DC',
		'DCC',
		'DCCC',
		'CM',
		'',
		'X',
		'XX',
		'XXX',
		'XL',
		'L',
		'LX',
		'LXX',
		'LXXX',
		'XC',
		'',
		'I',
		'II',
		'III',
		'IV',
		'V',
		'VI',
		'VII',
		'VIII',
		'IX'
	];
	let roman = '';
	let i = 3;
	while (i--) {
		const digit = digits.pop();
		roman = (key[+(digit || '0') + i * 10] || '') + roman;
	}
	return Array(+digits.join('') + 1).join('M') + roman;
};

export const formatCurrency = (value: string | number | null | undefined) => {
	return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(
		Number(value || 0)
	);
};

export const terbilang = (value: number | string | null | undefined): string => {
	const raw = String(value ?? '0').trim();
	const isNegative = raw.startsWith('-');
	const strValue = raw.replace(/[^0-9.]/g, '');
	let [intStr, decStr] = strValue.split('.');

	intStr = intStr?.replace(/^0+/, '') || '0';

	const units = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan'];
	const suffixes = ['', 'ribu', 'juta', 'miliar', 'triliun', 'kuadriliun'];

	const get3Digits = (s: string): string => {
		const n = s.padStart(3, '0');
		const h = n[0];
		const t = n[1];
		const u = n[2];
		let res = '';

		if (h === '1') res += ' seratus';
		else if (h !== '0') res += ` ${units[Number(h)]} ratus`;

		if (t === '0') {
			if (u !== '0') res += ` ${units[Number(u)]}`;
		} else if (t === '1') {
			if (u === '0') res += ' sepuluh';
			else if (u === '1') res += ' sebelas';
			else res += ` ${units[Number(u)]} belas`;
		} else {
			res += ` ${units[Number(t)]} puluh`;
			if (u !== '0') res += ` ${units[Number(u)]}`;
		}
		return res;
	};

	let result = '';

	if (intStr === '0') {
		result = 'nol';
	} else {
		const chunks: string[] = [];
		for (let i = intStr.length; i > 0; i -= 3) {
			chunks.push(intStr.substring(Math.max(0, i - 3), i));
		}

		for (let i = 0; i < chunks.length; i++) {
			const chunk = chunks[i];
			if (chunk === '000' || chunk === '0' || chunk === '00') continue;

			const chunkText = get3Digits(chunk);

			if (i === 1 && chunk.replace(/^0+/, '') === '1') {
				result = ` seribu${result}`;
				continue;
			}

			result = chunkText + (suffixes[i] ? ` ${suffixes[i]}` : '') + result;
		}
	}

	if (decStr) {
		result += ' koma';
		for (const digit of decStr) {
			if (digit === '0') result += ' nol';
			else result += ` ${units[Number(digit)]}`;
		}
	}

	const normalized = result.trim().replace(/\s+/g, ' ');
	return isNegative && normalized !== 'nol' ? `minus ${normalized}` : normalized;
};

export type NumberFormatInfo = {
	value: number;
	decimalSeparator: 'dot' | 'comma' | null;
	decimalPlaces: number;
	valueString: string;
};

export const parseNumberFormat = (
	input: string | number | null | undefined
): NumberFormatInfo | null => {
	if (input === null || input === undefined || input === '') return null;
	let str = input.toString().trim();

	if (!/^-?[\d.,]+$/.test(str)) {
		return null;
	}

	const dotPosition = str.lastIndexOf('.');
	const commaPosition = str.lastIndexOf(',');
	let decimalSeparator: 'dot' | 'comma' | null = null;

	if (dotPosition !== -1 && commaPosition !== -1) {
		if (commaPosition > dotPosition) {
			decimalSeparator = 'comma';
			str = str.replace(/\./g, '').replace(',', '.');
		} else {
			decimalSeparator = 'dot';
			str = str.replace(/,/g, '');
		}
	} else if (commaPosition !== -1) {
		const commaCount = (str.match(/,/g) || []).length;
		if (commaCount > 1) {
			str = str.replace(/,/g, '');
		} else {
			decimalSeparator = 'comma';
			str = str.replace(',', '.');
		}
	} else if (dotPosition !== -1) {
		const dotCount = (str.match(/\./g) || []).length;
		if (dotCount > 1) {
			str = str.replace(/\./g, '');
		} else {
			const [integerPart, decimalPart = ''] = str.split('.');
			if (decimalPart.length === 3 && integerPart !== '0' && integerPart !== '-0') {
				str = str.replace('.', '');
			} else {
				decimalSeparator = 'dot';
			}
		}
	}

	const parsedValue = Number.parseFloat(str);
	if (Number.isNaN(parsedValue)) return null;

	const parts = str.split('.');
	const decimalPlaces = decimalSeparator !== null && parts[1] ? parts[1].length : 0;
	const valueString = parsedValue.toLocaleString('id-ID', {
		minimumFractionDigits: decimalPlaces,
		maximumFractionDigits: decimalPlaces
	});
	return { value: parsedValue, valueString, decimalSeparator, decimalPlaces };
};

export const toNum = (value: string) => {
	const parsed = parseNumberFormat(value);
	if (parsed) {
		return parsed.valueString;
	}
	return '-';
};

export const parseRange = (value: string | number | null | undefined) => {
	if (value === null || value === undefined || value === '') return null;
	const str = value.toString().trim();
	const parts = str.split('-');
	if (parts.length !== 2) return null;

	const first = parseNumberFormat(parts[0]);
	const second = parseNumberFormat(parts[1]);
	if (first && second && first.value < second.value) {
		return {
			min: first.valueString,
			max: second.valueString,
			minValue: first.value,
			maxValue: second.value,
			range: `${first.valueString} - ${second.valueString}`,
			decimalPlaces: Math.max(first.decimalPlaces, second.decimalPlaces)
		};
	}

	return null;
};

export const formatNumber = (value: number | null | undefined): string => {
	return new Intl.NumberFormat('id-ID').format(Number(value || 0));
};

export const formatTax = (tax: number, hasValue: number): string => {
	if (!hasValue) return '-';
	if (!tax) return '0%';
	return `${tax}%`;
};

export const formatPagu = (pagu: number, hasValue?: boolean): string => {
	const check = typeof hasValue === 'boolean' ? hasValue : pagu;
	if (!check) return '-';
	return formatNumber(pagu);
};

export const formatSelisih = (selisih: number, hasValue: boolean): string => {
	if (!hasValue) return '-';
	if (selisih === 0) return '0';
	const formatted = formatNumber(Math.abs(selisih));
	return selisih < 0 ? `(${formatted})` : formatted;
};

export type AccountingNumberOptions = {
	prefix?: string;
	emptyDisplay?: string;
	fractionDigits?: number;
};

export const formatAccountingNumber = (
	value: number | null | undefined,
	options?: AccountingNumberOptions
): string => {
	const { prefix = '', emptyDisplay = '-', fractionDigits } = options ?? {};
	if (!value) return emptyDisplay;

	const localeOptions: Intl.NumberFormatOptions | undefined =
		fractionDigits !== undefined
			? { minimumFractionDigits: fractionDigits, maximumFractionDigits: fractionDigits }
			: undefined;

	const formatted = `${prefix}${Math.abs(value).toLocaleString('id-ID', localeOptions)}`;
	return value < 0 ? `(${formatted})` : formatted;
};
