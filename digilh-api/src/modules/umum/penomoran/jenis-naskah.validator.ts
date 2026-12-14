import {
	_default,
	array,
	boolean,
	coerce,
	extend,
	maxLength,
	minLength,
	nullish,
	optional,
	partial,
	refine,
	strictObject,
	string,
	stringbool,
	superRefine,
	trim,
	union,
	uuidv7
} from 'zod/mini';

import { OffsetSchema, statusSchema } from '@/core/validators/zod';

export const JenisNaskahParamSchema = strictObject({ id: uuidv7() });

export const JenisNaskahFindSchema = extend(OffsetSchema, {
	status: optional(
		union([
			coerce.number().check(statusSchema),
			array(coerce.number().check(statusSchema)).check(minLength(2))
		])
	),
	isTerpusat: optional(
		stringbool({ truthy: ['true', '1', 'yes', 'y', 'on'], falsy: ['false', '0', 'no', 'n', 'off'] })
	)
});

const JenisNaskahFields = {
	nama: string().check(trim(), minLength(1), maxLength(127)),
	kode: nullish(string().check(trim(), minLength(1), maxLength(31))),
	isTerpusat: boolean(),
	deskripsi: nullish(string().check(trim(), minLength(1), maxLength(255)))
};

export const JenisNaskahCreateSchema = strictObject({
	...JenisNaskahFields,
	kode: _default(JenisNaskahFields.kode, null),
	isTerpusat: _default(JenisNaskahFields.isTerpusat, false),
	deskripsi: _default(JenisNaskahFields.deskripsi, null)
});

export const JenisNaskahUpdateSchema = partial(
	strictObject({ ...JenisNaskahFields, status: statusSchema })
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
