import type { Resolver } from 'react-hook-form';
import {
	appendErrors,
	type Field,
	type FieldError,
	type FieldErrors,
	type FieldValues,
	get,
	type InternalFieldName,
	type Ref,
	type ResolverOptions,
	set
} from 'react-hook-form';
import { type input, type output, safeParse } from 'zod/mini';
import type { $ZodIssue, $ZodType } from 'zod/v4/core';

const setCustomValidity = (ref: Ref, fieldPath: string, errors: FieldErrors) => {
	if (ref && 'reportValidity' in ref) {
		const error = get(errors, fieldPath) as FieldError | undefined;
		ref.setCustomValidity(error?.message || '');

		ref.reportValidity();
	}
};

const isNameInFieldArray = (names: InternalFieldName[], name: InternalFieldName) => {
	const path = escapeBrackets(name);
	return names.some((n) => escapeBrackets(n).match(`^${path}\\.\\d+`));
};

const escapeBrackets = (input: string): string => input.replace(/\]|\[/g, '');

const validateFieldsNatively = <TFieldValues extends FieldValues>(
	errors: FieldErrors,
	options: ResolverOptions<TFieldValues>
): void => {
	for (const fieldPath in options.fields) {
		const field = options.fields[fieldPath];
		if (field?.ref && 'reportValidity' in field.ref) {
			setCustomValidity(field.ref, fieldPath, errors);
		} else if (field?.refs) {
			field.refs.forEach((ref: HTMLInputElement) => setCustomValidity(ref, fieldPath, errors));
		}
	}
};

const toNestErrors = <TFieldValues extends FieldValues>(
	errors: FieldErrors,
	options: ResolverOptions<TFieldValues>
): FieldErrors<TFieldValues> => {
	options.shouldUseNativeValidation && validateFieldsNatively(errors, options);

	const fieldErrors = {} as FieldErrors<TFieldValues>;
	for (const path in errors) {
		const field = get(options.fields, path) as Field['_f'] | undefined;
		const error = Object.assign(errors[path] || {}, { ref: field?.ref });

		if (isNameInFieldArray(options.names || Object.keys(errors), path)) {
			const fieldArrayErrors = Object.assign({}, get(fieldErrors, path));

			set(fieldArrayErrors, 'root', error);
			set(fieldErrors, path, fieldArrayErrors);
		} else {
			set(fieldErrors, path, error);
		}
	}

	return fieldErrors;
};

const parseZod4Issues = (zodErrors: $ZodIssue[], validateAllFieldCriteria: boolean) => {
	const errors: Record<string, FieldError> = {};
	for (; zodErrors.length; ) {
		const error = zodErrors[0];
		const { code, message, path } = error;
		const _path = path.join('.');

		if (!errors[_path]) {
			if (error.code === 'invalid_union' && error.errors.length > 0) {
				const unionError = error.errors[0][0];

				errors[_path] = { message: unionError.message, type: unionError.code };
			} else {
				errors[_path] = { message, type: code };
			}
		}

		if (error.code === 'invalid_union') {
			error.errors.forEach((unionError) => unionError.forEach((e) => zodErrors.push(e)));
		}

		if (validateAllFieldCriteria) {
			const types = errors[_path].types;
			const messages = types?.[error.code];

			errors[_path] = appendErrors(
				_path,
				validateAllFieldCriteria,
				errors,
				code,
				messages ? ([] as string[]).concat(messages as string[], error.message) : error.message
			) as FieldError;
		}

		zodErrors.shift();
	}

	return errors;
};

export const zodResolver =
	<
		I extends FieldValues = FieldValues,
		TContext = unknown,
		O extends FieldValues = I,
		T extends $ZodType<I, O> = $ZodType<I, O>
	>(
		schema: T
	): Resolver<input<T>, TContext, output<T>> =>
	(values, _context, options) => {
		const validatedData = safeParse(schema, values);

		if (validatedData.success) {
			return { errors: {}, values: validatedData.data };
		} else {
			return {
				values: {},
				errors: toNestErrors(
					parseZod4Issues(
						validatedData.error.issues,
						!options.shouldUseNativeValidation && options.criteriaMode === 'all'
					),
					options
				)
			};
		}
	};
