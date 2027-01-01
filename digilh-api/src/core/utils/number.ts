export const numberToLocaleString = (num: number, options?: Intl.NumberFormatOptions) => {
	return num.toLocaleString('id-ID', {
		minimumFractionDigits: 0,
		maximumFractionDigits: 20,
		...options
	});
};

export interface NumberFormatInfo {
	value: number;
	decimalSeparator: 'dot' | 'comma' | null;
	decimalPlaces: number;
	valueString: string;
}

// Parses various numeric string formats into a normalized value, decimal separator, and decimal places
export const parseNumberFormat = (
	input: string | number | null | undefined
): NumberFormatInfo | null => {
	if (input === null || input === undefined || input === '') return null;
	let str = input.toString().trim();

	// 1. Validate strict numeric format (optional leading minus, digits with dot/comma separators)
	if (!/^-?\d+(?:[.,]\d+)*$/.test(str)) {
		return null;
	}

	const dotPosition = str.lastIndexOf('.');
	const commaPosition = str.lastIndexOf(',');
	let decimalSeparator: 'dot' | 'comma' | null = null;

	// CASE A: Both dot and comma present (e.g. "10.000,5" or "10,000.5")
	// The last punctuation mark is always the decimal separator
	if (dotPosition !== -1 && commaPosition !== -1) {
		if (commaPosition > dotPosition) {
			// ID format ("10.000,5") -> remove dots, replace comma with dot
			decimalSeparator = 'comma';
			str = str.replace(/\./g, '').replace(',', '.');
		} else {
			// US format ("10,000.5") -> remove commas only
			decimalSeparator = 'dot';
			str = str.replace(/,/g, '');
		}
	}
	// CASE B: Only COMMA present (e.g. "10,5" or "1,000,000")
	else if (commaPosition !== -1) {
		const commaCount = (str.match(/,/g) || []).length;
		// Multiple commas ("1,000,000") are thousands separators -> remove all
		if (commaCount > 1) {
			str = str.replace(/,/g, '');
		} else {
			// In Indonesian locale, a single comma is treated as a decimal separator
			decimalSeparator = 'comma';
			str = str.replace(',', '.');
		}
	}
	// CASE C: Only DOT present (e.g. "10.5", "0.125", "10.000", or "1.000.000")
	else if (dotPosition !== -1) {
		const dotCount = (str.match(/\./g) || []).length;
		// Multiple dots ("1.000.000") are thousands separators -> remove all
		if (dotCount > 1) {
			str = str.replace(/\./g, '');
		} else {
			// Single dot ("10.000" vs "10.5" vs "0.125"):
			// Treat as thousands separator only if fractional part has exactly 3 digits and integer part is non-zero
			const [integerPart, decimalPart] = str.split('.');
			const absIntegerPart = integerPart.replace(/^-/, '');
			if (decimalPart.length === 3 && !/^0+$/.test(absIntegerPart)) {
				str = str.replace('.', '');
			} else {
				decimalSeparator = 'dot';
			}
		}
	}

	const parsedValue = parseFloat(str);
	if (Number.isNaN(parsedValue)) return null;

	// Count fractional digits from the normalized string (clamped to 20 for Intl.NumberFormat)
	const parts = str.split('.');
	const decimalPlaces = Math.min(decimalSeparator !== null && parts[1] ? parts[1].length : 0, 20);
	const valueString = numberToLocaleString(parsedValue, {
		minimumFractionDigits: decimalPlaces,
		maximumFractionDigits: decimalPlaces
	});
	return { value: parsedValue, valueString, decimalSeparator, decimalPlaces };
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

export const formatNumber = (val: string | number | null | undefined): number => {
	if (!val) return 0;
	return typeof val === 'number' ? val : Number(val) || 0;
};
