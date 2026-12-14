import {
	_default,
	array,
	coerce,
	extend,
	int32,
	maxLength,
	minLength,
	nonnegative,
	nullish,
	optional,
	partial,
	pick,
	positive,
	refine,
	strictObject,
	string,
	superRefine,
	trim,
	uuidv7
} from 'zod/mini';

import { getCurrentYear } from '@core/utils/date';
import { OffsetSchema, statusSchema, statusStringSchema } from '@/core/validators/zod';

export const SumberDanaParamSchema = strictObject({ id: uuidv7() });

export const SumberDanaListQuerySchema = partial(
	extend(OffsetSchema, {
		tahun: _default(coerce.number().check(int32(), positive()), getCurrentYear),
		level: coerce.number().check(int32()),
		kodeDana: string(),
		status: statusStringSchema,
		setInput: coerce.number().check(int32()),
		setKabKota: coerce.number().check(int32()),
		setProv: coerce.number().check(int32())
	})
);

export const SumberDanaCountSchema = pick(SumberDanaListQuerySchema, {
	search: true,
	tahun: true,
	level: true,
	kodeDana: true,
	status: true,
	setInput: true,
	setKabKota: true,
	setProv: true
});

const SumberDanaFields = {
	kodeDana: string().check(trim(), minLength(1), maxLength(63)),
	namaDana: string().check(trim(), minLength(1), maxLength(511)),
	level: int32().check(positive()),
	setInput: optional(int32().check(nonnegative())),
	setKabKota: optional(int32().check(nonnegative())),
	setProv: optional(int32().check(nonnegative())),
	tahun: nullish(array(int32().check(positive())))
};

export const SumberDanaCreateSchema = strictObject(SumberDanaFields);

export const SumberDanaUpdateSchema = partial(
	strictObject({
		...SumberDanaFields,
		tahun: array(int32().check(positive())),
		status: statusSchema
	})
).check(
	refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong'),
	superRefine((data, ctx) => {
		const hasStatus = data.status !== undefined;

		const hasOtherField = Object.entries(data).some(
			([key, value]) => key !== 'status' && value !== undefined
		);

		if (hasStatus && hasOtherField) {
			ctx.addIssue({
				code: 'custom',
				message: 'Pembaruan status tidak boleh digabung dengan bidang lain'
			});
		}
	})
);
