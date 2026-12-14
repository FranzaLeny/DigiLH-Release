import type { Env, Input, MiddlewareHandler, ValidationTargets } from 'hono';
import { validator } from 'hono/validator';
import type { ZodError } from 'zod';
import {
	flattenError,
	prettifyError,
	treeifyError,
	type input as ZInput,
	type output as ZOutput,
	type ZodMiniType
} from 'zod/mini';

import { AppError } from '@core/utils/error';

type HasUndefined<T> = undefined extends T ? true : false;

const sourceMap: Record<keyof ValidationTargets, { errorCode: string; message: string }> = {
	query: { errorCode: 'INVALID_QUERY_PARAM', message: 'Query Parameter' },
	param: { errorCode: 'INVALID_PATH_PARAM', message: 'Path Parameter' },
	header: { errorCode: 'INVALID_HEADER', message: 'Header' },
	cookie: { errorCode: 'INVALID_COOKIE', message: 'Cookie' },
	form: { errorCode: 'INVALID_FORM_DATA', message: 'Form' },
	json: { errorCode: 'INVALID_JSON_DATA', message: 'Data' }
};

export const zValidator = <
	T extends ZodMiniType,
	Target extends keyof ValidationTargets,
	E extends Env,
	P extends string,
	In = ZInput<T>,
	Out = ZOutput<T>,
	I extends Input = {
		in: HasUndefined<In> extends true
			? {
					[K in Target]?: In extends ValidationTargets[K]
						? In
						: { [K2 in keyof In]?: ValidationTargets[K][K2] };
				}
			: {
					[K in Target]: In extends ValidationTargets[K]
						? In
						: { [K2 in keyof In]: ValidationTargets[K][K2] };
				};
		out: { [K in Target]: Out };
	},
	V extends I = I
>(
	target: Target,
	schema: T,
	actionTitle?: string
): MiddlewareHandler<E, P, V> =>
	//@ts-expect-error not typed well
	validator(target, async (value) => {
		const title = actionTitle ? `Gagal ${actionTitle}` : 'Data tidak valid';
		return await schema.parseAsync(value).catch((e: ZodError) => {
			const { errorCode, message: sourceMessage } = sourceMap[target];
			let error = flattenError(e);
			const errors = prettifyError(e);

			if (!Object.keys(error.fieldErrors).length) {
				const tree = treeifyError(e);
				if ('properties' in tree && typeof tree.properties === 'object' && tree.properties !== null) {
					const properties = tree.properties as Record<string, { errors: string[] }>;
					Object.keys(properties).forEach((key) => {
						if (properties?.[key]?.errors?.length) {
							const messages = new Set(properties?.[key]?.errors);
							error = { ...error, fieldErrors: { [key]: [...messages], ...error.fieldErrors } };
						}
					});
				}
			}
			const errMessages = [
				title,
				`Pastikan ${sourceMessage} yang Anda kirim sudah benar`,
				...error.formErrors
			];

			throw new AppError({
				statusCode: 400,
				errorCode,
				message: errMessages?.join('; '),
				...error,
				errors
			});
		});
	});
