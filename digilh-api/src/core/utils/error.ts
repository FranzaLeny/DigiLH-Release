import { APIError } from 'better-auth';
import { DrizzleQueryError } from 'drizzle-orm';
import { $ZodError, flattenError } from 'zod/v4/core';

export interface ResultError {
	statusCode: 400 | 401 | 403 | 404 | 409 | 422 | 500;
	message: string;
	errorCode: string;
	[key: string]: unknown;
}

export class AppError extends Error {
	error: ResultError;

	constructor(errors?: {
		message?: string;
		statusCode?: 401 | 403 | 404 | 409 | 422 | 500 | 400;
		errorCode: string;
		[key: string]: unknown;
	}) {
		super(errors?.message || 'Terjadi kesalahan pada server. Silakan coba lagi nanti.');
		this.name = errors?.errorCode || 'INTERNAL_SERVER_ERROR';
		this.error = {
			message: errors?.message || 'Terjadi kesalahan pada server. Silakan coba lagi nanti.',
			statusCode: errors?.statusCode || 500,
			errorCode: errors?.errorCode || 'INTERNAL_SERVER_ERROR',
			...errors
		};
		if (Error.captureStackTrace) {
			Error.captureStackTrace(this, this.constructor);
		}
		Object.setPrototypeOf(this, AppError.prototype);
	}
}

export const zodErrorHandler = (
	err: $ZodError,
	title?: string
): ResultError & { fieldErrors: Record<string, string[]>; formErrors: string[] } => {
	const errorName = 'VALIDATION_ERROR';
	const statusCode = 400 as const;
	const message = title || 'Data yang dikirim tidak valid. Silakan periksa data yang Anda kirim';
	const { fieldErrors, formErrors } = flattenError(err);

	return { fieldErrors, formErrors, message, statusCode, errorCode: errorName };
};

export const routeErrorHandler = async (err: unknown): Promise<ResultError> => {
	let result: ResultError = {
		message: 'Terjadi kesalahan pada server. Silakan coba lagi nanti.',
		statusCode: 500,
		errorCode: 'INTERNAL_SERVER_ERROR'
	};

	if (process.env.VERCEL_ENV === 'preview') {
		console.error(err);
	}

	if (
		err instanceof APIError ||
		(err &&
			typeof err === 'object' &&
			'statusCode' in err &&
			'body' in err &&
			(err.constructor?.name === 'APIError' || (err as { name?: string }).name === 'APIError'))
	) {
		const apiErr = err as {
			body?: { code?: string; message?: string };
			statusCode?: number;
			message?: string;
		};
		result = {
			errorCode: apiErr.body?.code || 'INTERNAL_SERVER_ERROR',
			message: apiErr.body?.message || 'Terjadi kesalahan pada server. Silakan coba lagi nanti.',
			statusCode: apiErr.statusCode as ResultError['statusCode']
		};
	} else if (err instanceof AppError) {
		result = err?.error;
	} else if (err instanceof $ZodError) {
		result = zodErrorHandler(err);
	} else if (err instanceof DrizzleQueryError) {
		result = drizzleErrorHandler(err);
	}
	if (process.env.NODE_ENV === 'development') console.error(err);

	return result;
};

export const forbidden = (): never => {
	throw new AppError({
		message: 'Anda tidak memiliki akses.',
		errorCode: 'FORBIDDEN',
		statusCode: 403
	});
};

interface ThrowDataErrorOptions {
	dataName?: string;
	isLocked?: boolean;
	lockedErrorCode?: ResultError['errorCode'];
	notFoundErrorCode?: ResultError['errorCode'];
	lockedStatusCode?: ResultError['statusCode'];
	notFoundStatusCode?: ResultError['statusCode'];
	lockedMessage?: ResultError['message'];
	notFoundMessage?: ResultError['message'];
	[key: string]: unknown;
}

type TrowDataError = (options: ThrowDataErrorOptions) => never;

const _throwDataError: TrowDataError = (options) => {
	const {
		dataName = 'Data',
		isLocked = false,
		lockedMessage,
		notFoundMessage,
		lockedErrorCode,
		notFoundErrorCode,
		lockedStatusCode,
		notFoundStatusCode,
		...other
	} = options;
	const defaultMessage = isLocked
		? lockedMessage || `${dataName} tidak dapat diubah.`
		: notFoundMessage || `${dataName} tidak ditemukan.`;

	const defaultCode = isLocked
		? lockedErrorCode || 'DATA_LOCKED'
		: notFoundErrorCode || 'DATA_NOT_FOUND';
	const defaultStatus = isLocked ? lockedStatusCode || 422 : notFoundStatusCode || 404;

	throw new AppError({
		message: defaultMessage,
		errorCode: defaultCode,
		statusCode: defaultStatus,
		...other
	});
};

interface ValidateOrThrowOptions<T> {
	dataName?: string;
	shouldLock?: boolean | ((data: NonNullable<T>) => boolean);
	lockedErrorCode?: ResultError['errorCode'] | ((data: NonNullable<T>) => ResultError['errorCode']);
	lockedMessage?: ResultError['message'] | ((data: NonNullable<T>) => ResultError['message']);
	lockedStatusCode?:
		| ResultError['statusCode']
		| ((data: NonNullable<T>) => ResultError['statusCode']);
	notFoundErrorCode?: ResultError['errorCode'];
	notFoundStatusCode?: ResultError['statusCode'];
	notFoundMessage?: ResultError['message'];
	[key: string]: unknown;
}
type ValidateOrThrow = <T>(
	operation: () => Promise<T>,
	options: ValidateOrThrowOptions<T>
) => Promise<never>;

export const validateOrThrow: ValidateOrThrow = async (operation, options) => {
	const result = await operation();
	const {
		shouldLock,
		lockedErrorCode,
		notFoundErrorCode,
		lockedStatusCode,
		notFoundStatusCode,
		lockedMessage,
		notFoundMessage,
		dataName,
		...other
	} = options;
	if (result) {
		const locked = typeof shouldLock === 'function' ? shouldLock(result) : shouldLock || false;
		const _lockedErrorCode =
			typeof lockedErrorCode === 'function' ? lockedErrorCode(result) : lockedErrorCode;
		const _lockedStatusCode =
			typeof lockedStatusCode === 'function' ? lockedStatusCode(result) : lockedStatusCode;
		const _lockedMessage =
			typeof lockedMessage === 'function' ? lockedMessage(result) : lockedMessage;
		_throwDataError({
			isLocked: locked,
			lockedErrorCode: _lockedErrorCode,
			notFoundErrorCode,
			lockedStatusCode: _lockedStatusCode,
			notFoundStatusCode,
			lockedMessage: _lockedMessage,
			notFoundMessage,
			dataName,
			...other
		});
	}

	_throwDataError({ notFoundErrorCode, notFoundStatusCode, notFoundMessage, dataName, ...other });
};

interface ResolveOrThrowOptions<Data, T> {
	shouldError?: boolean | ((value: NonNullable<Data>) => boolean);
	transform?: T;
	errorMessage?: string | ((value: NonNullable<Data>) => string);
	dataName?: string;
	errorCode?: string | ((value: NonNullable<Data>) => string);
	errorStatusCode?:
		| ResultError['statusCode']
		| ((value: NonNullable<Data>) => ResultError['statusCode']);
	notFoundErrorCode?: ResultError['errorCode'];
	notFoundStatusCode?: ResultError['statusCode'];
	notFoundMessage?: ResultError['message'];
	statusCode?: ResultError['statusCode'];
	[key: string]: unknown;
}

export const resolveOrThrow = async <
	Data,
	T extends ((value: NonNullable<Data>) => unknown) | undefined = undefined
>(
	fn: () => Promise<Data>,
	options?: ResolveOrThrowOptions<Data, T>
): Promise<T extends (value: NonNullable<Data>) => infer R ? R : NonNullable<Data>> => {
	return fn().then((value) => {
		const {
			errorMessage,
			errorCode,
			errorStatusCode,
			dataName = 'Data',
			notFoundErrorCode,
			notFoundStatusCode,
			notFoundMessage,
			shouldError,
			transform,
			...other
		} = options || {};

		if (value === null || value === undefined) {
			throw new AppError({
				message: notFoundMessage || `${dataName} tidak ditemukan.`,
				errorCode: notFoundErrorCode || 'DATA_NOT_FOUND',
				statusCode: notFoundStatusCode || 404,
				...other
			});
		}

		const _shouldError = typeof shouldError === 'function' ? shouldError(value) : shouldError;

		if (_shouldError) {
			const _errorCode = typeof errorCode === 'function' ? errorCode(value) : errorCode;
			const _errorMessage = typeof errorMessage === 'function' ? errorMessage(value) : errorMessage;
			const _errorStatusCode =
				typeof errorStatusCode === 'function' ? errorStatusCode(value) : errorStatusCode;

			throw new AppError({
				message: _errorMessage || `${dataName} tidak valid.`,
				errorCode: _errorCode || 'DATA_INVALID',
				statusCode: _errorStatusCode || 422,
				...other
			});
		}
		return (transform ? transform(value) : value) as T extends (value: NonNullable<Data>) => infer R
			? R
			: NonNullable<Data>;
	});
};

const postgresErrorMap: Record<string, ResultError> = {
	'23503': { message: 'Data sedang digunakan.', errorCode: 'DATA_IN_USE', statusCode: 409 },
	'23503_1': {
		message: 'Data tidak dapat diubah karena sumber tidak valid.',
		errorCode: 'INVALID_VALUE',
		statusCode: 400
	},
	'23506': {
		message: 'Data tidak bisa dihapus karena masih terkait.',
		errorCode: 'DATA_RESTRICTED',
		statusCode: 409
	},
	'23508': {
		message: 'Data tidak boleh kosong.',
		errorCode: 'DATA_CANNOT_BE_EMPTY',
		statusCode: 409
	},

	'23505': { message: 'Data sudah ada.', errorCode: 'DATA_ALREADY_EXISTS', statusCode: 409 },

	'23502': { message: 'Field wajib diisi.', errorCode: 'DATA_CANNOT_BE_EMPTY', statusCode: 422 },

	'23514': { message: 'Nilai tidak valid.', errorCode: 'INVALID_VALUE', statusCode: 400 },

	'22001': { message: 'Data terlalu panjang.', errorCode: 'DATA_TOO_LONG', statusCode: 400 },

	'22003': {
		message: 'Nilai terlalu besar atau kecil.',
		errorCode: 'NUMERIC_OUT_OF_RANGE',
		statusCode: 400
	},

	'22018': { message: 'Format data tidak valid.', errorCode: 'INVALID_TYPE_CAST', statusCode: 400 },
	'22P02': {
		message: 'Format input tidak valid.',
		errorCode: 'INVALID_TEXT_REPRESENTATION',
		statusCode: 400
	},

	'22012': {
		message: 'Terjadi pembagian dengan nol.',
		errorCode: 'DIVISION_BY_ZERO',
		statusCode: 400
	},

	'23501': {
		message: 'Data konflik dengan record lain.',
		errorCode: 'EXCLUSION_VIOLATION',
		statusCode: 409
	},

	'23P01': {
		message: 'Data konflik dengan record lain.',
		errorCode: 'EXCLUSION_VIOLATION',
		statusCode: 409
	},

	'42601': { message: 'Terjadi kesalahan pada server.', errorCode: 'SYNTAX_ERROR', statusCode: 500 }
};

export const drizzleErrorHandler = (err: unknown): ResultError => {
	const error = err as { cause: { code?: string; message?: string; detail?: string } };
	const code = error?.cause?.code;

	if (code && postgresErrorMap[code]) {
		if (code === '23503' && error.cause?.detail?.includes('is not present in table')) {
			return postgresErrorMap['23503_1'];
		}
		return postgresErrorMap[code];
	}

	return {
		message: 'Terjadi kesalahan pada server. Silakan coba lagi nanti.',
		errorCode: 'INTERNAL_SERVER_ERROR',
		statusCode: 500
	};
};

export const unprocessableEntity = (
	message: string,
	errorCode = 'UNPROCESSABLE_ENTITY',
	other: Record<string, unknown> = {}
): never => {
	throw new AppError({ message, errorCode, statusCode: 422, ...other });
};

export const unauthorized = (): never => {
	throw new AppError({
		message: 'Harap login terlebih dahulu.',
		errorCode: 'UNAUTHORIZED',
		statusCode: 401
	});
};
