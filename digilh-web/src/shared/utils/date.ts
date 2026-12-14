import { tz } from '@date-fns/tz';
import {
	differenceInDays as differenceInDaysFns,
	type FormatISOOptions,
	format,
	formatDistance,
	formatDistanceToNow as formatDistanceToNowFns,
	formatISO,
	getYear as getYearFns,
	isSameDay,
	isSameMonth,
	isValid
} from 'date-fns';
import { id } from 'date-fns/locale';

export type ValueDateOrString = string | Date | null | undefined | number;

const setTz = (value?: string) => tz(value || 'Asia/Makassar');

export const isValidDate = (date: ValueDateOrString): date is string | Date | number => {
	if (!date) return false;
	if (date instanceof Date) return isValid(date);
	const parsed = new Date(date);
	return isValid(parsed);
};

export const formatLongDate = (date?: ValueDateOrString): string => {
	if (isValidDate(date)) {
		return format(date, 'PPP', { locale: id, in: setTz() });
	}
	return '';
};

export const formatFullDate = (date?: ValueDateOrString): string => {
	if (isValidDate(date)) {
		return format(date, 'PPPP', { locale: id, in: setTz() });
	}
	return '';
};

export const ISO_FORMAT_WITH_TZ = "yyyy-MM-dd'T'HH:mm:ss.SSSXXX";

export const formatDate = (date?: ValueDateOrString, formatString?: string) => {
	if (isValidDate(date)) {
		if (!formatString || formatString === ISO_FORMAT_WITH_TZ) {
			return new Date(date).toISOString();
		}
		if (formatString === 'long') {
			return format(date, 'PPP', { locale: id, in: setTz() });
		}
		if (formatString === 'full') {
			return format(date, 'PPPP', { locale: id, in: setTz() });
		}
		if (formatString === 'short') {
			return format(date, 'P', { locale: id, in: setTz() });
		}
		if (formatString === 'medium') {
			return format(date, 'PP', { locale: id, in: setTz() });
		}
		return format(date, formatString, { locale: id, in: setTz() });
	}
	return '';
};
export const formatRange = (params: {
	startDate?: ValueDateOrString;
	endDate?: ValueDateOrString;
	separator?: string;
	sort?: boolean;
}) => {
	const { startDate, endDate, separator = 's.d', sort = false } = params;
	const formatString = sort ? 'd-MM-yy' : 'dd MMMM yyyy';

	if (isValidDate(startDate) && isValidDate(endDate)) {
		const start = new Date(startDate);
		const end = new Date(endDate);

		if (isSameDay(start, end)) {
			return format(start, formatString, { locale: id, in: setTz() });
		}

		if (isSameMonth(start, end)) {
			return `${format(start, sort ? 'd' : 'dd', { locale: id, in: setTz() })} ${separator} ${format(
				end,
				formatString,
				{ locale: id, in: setTz() }
			)}`;
		}

		return `${format(start, formatString, { locale: id, in: setTz() })} ${separator} ${format(
			end,
			formatString,
			{ locale: id, in: setTz() }
		)}`;
	}
	if (isValidDate(startDate)) {
		return format(startDate, formatString, { locale: id, in: setTz() });
	}
	if (isValidDate(endDate)) {
		return format(endDate, formatString, { locale: id, in: setTz() });
	}
	return '';
};

export const formatIsoDate = (date?: ValueDateOrString, options?: FormatISOOptions) => {
	if (isValidDate(date)) {
		return formatISO(date, { representation: 'complete', ...options });
	}
	return '';
};

export const differenceInDays = (fromDate: ValueDateOrString, toDate: ValueDateOrString) => {
	if (isValidDate(fromDate) && isValidDate(toDate)) {
		return differenceInDaysFns(fromDate, toDate, { in: setTz() });
	}
	return 0;
};

export const formatDistanceToNow = (date: ValueDateOrString): string => {
	if (isValidDate(date)) {
		return formatDistanceToNowFns(date, { addSuffix: true, locale: id, in: setTz() });
	}
	return '';
};

export const formatLongDateTime = (date: ValueDateOrString, formatString = 'PPPppp'): string => {
	if (isValidDate(date)) {
		const value = format(date, formatString, { locale: id, in: setTz() });
		return `${value} WITA`;
	}
	return '';
};

export const formatFullDateTime = (date: ValueDateOrString): string => {
	if (isValidDate(date)) {
		const value = format(date, 'PPPPpppp', { locale: id, in: setTz() });
		return `${value} WITA`;
	}
	return '';
};
export const formatTime = (date: ValueDateOrString): string => {
	if (isValidDate(date)) {
		return format(date, 'HH:mm', { locale: id, in: setTz() });
	}
	return '';
};

export const parsePlainDate = (date?: ValueDateOrString): Date | undefined => {
	if (!date) return undefined;
	if (date instanceof Date) {
		return isValid(date) ? date : undefined;
	}
	if (typeof date === 'string') {
		const datePart = date.split('T')[0];
		const parts = datePart.split('-');
		if (parts.length === 3) {
			const year = Number(parts[0]);
			const month = Number(parts[1]);
			const day = Number(parts[2]);
			if (!Number.isNaN(year) && !Number.isNaN(month) && !Number.isNaN(day)) {
				return new Date(year, month - 1, day, 12, 0, 0);
			}
		}
		const fallback = new Date(date);
		return isValid(fallback) ? fallback : undefined;
	}
	if (typeof date === 'number') {
		const fallback = new Date(date);
		return isValid(fallback) ? fallback : undefined;
	}
	return undefined;
};

export const formatPlainDate = (date?: ValueDateOrString): string => {
	if (!date) return '';
	if (typeof date === 'string') {
		if (/^\d{4}-\d{2}-\d{2}/.test(date)) {
			return date.slice(0, 10);
		}
	}
	const d = date instanceof Date ? date : parsePlainDate(date);
	if (d && isValid(d)) {
		const year = d.getFullYear();
		const month = String(d.getMonth() + 1).padStart(2, '0');
		const day = String(d.getDate()).padStart(2, '0');
		return `${year}-${month}-${day}`;
	}
	return '';
};

export const parseDate = (date?: ValueDateOrString): Date | undefined => {
	return parsePlainDate(date);
};

export const getYear = (date?: ValueDateOrString) => {
	const _date = isValidDate(date) ? new Date(date) : new Date();
	return getYearFns(_date, { in: setTz() });
};

export const getMonths = (date?: ValueDateOrString) => {
	const year = getYear(date);
	return Array.from({ length: 12 }, (_, i) => {
		return { value: i + 1, label: format(new Date(year, i, 1), 'MMMM', { locale: id, in: setTz() }) };
	});
};

export const formatMonth = (date?: ValueDateOrString) => {
	const isMonthNumber = typeof date === 'number' && date >= 1 && date <= 12;

	if (isMonthNumber) {
		return format(new Date(2022, date - 1, 1), 'MMMM', { locale: id, in: setTz() });
	}
	const isMonthString = typeof date === 'string' && Number(date) >= 1 && Number(date) <= 12;
	if (isMonthString) {
		return format(new Date(2022, Number(date) - 1, 1), 'MMMM', { locale: id, in: setTz() });
	}
	if (isValidDate(date)) {
		return format(date, 'MMMM', { locale: id, in: setTz() });
	}
	return '';
};

export const formatTotalDuration = (days: number) => {
	const now = Date.now();
	const date = new Date(now + days * 24 * 60 * 60 * 1000);
	return formatDistance(now, date, { locale: id, in: setTz(), includeSeconds: true });
};
