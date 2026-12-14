import { coerce, pipe, transform, enum as zEnum } from 'zod/mini';

import { STATUS_VALUES } from '@/shared/constants/status';
import { getTahunRange } from '@/shared/constants/tahun';
import { messages } from './messages';

export const zStatusEnum = (statusKeys = STATUS_VALUES) => {
	const statusAsString = pipe(
		coerce.string(messages.status),
		zEnum(statusKeys.map(String), messages.status)
	);

	return pipe(
		statusAsString,
		transform((value) => Number(value))
	);
};

export const zTahunEnum = (years?: number[]) => {
	const currentYear = new Date().getFullYear();
	const yearOptions = years ?? getTahunRange(undefined, currentYear + 1);
	const tahunAsString = pipe(
		coerce.string(messages.status),
		zEnum(yearOptions.map(String), messages.status)
	);
	return pipe(
		tahunAsString,
		transform((value) => Number(value))
	);
};
