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
	refine,
	strictObject,
	string,
	superRefine,
	trim,
	uuidv7
} from 'zod/mini';

import { OffsetSchema, statusSchema } from '@/core/validators/zod';

export const LayananPublikParamSchema = strictObject({ id: uuidv7() });

export const LayananPublikQuerySchema = extend(OffsetSchema, {
	status: optional(coerce.number().check(statusSchema))
});

export const LayananPublikCreateSchema = strictObject({
	nama: string().check(trim(), minLength(1), maxLength(255)),
	deskripsi: string().check(trim(), minLength(1)),
	url: nullish(string().check(trim(), maxLength(511))),
	sasaran: nullish(string().check(trim(), maxLength(127))),
	waktuProses: nullish(string().check(trim(), maxLength(127))),
	persyaratan: nullish(array(string().check(trim()))),
	prosedur: nullish(array(string().check(trim()))),
	actionLabel: nullish(string().check(trim(), maxLength(63))),
	kontak: nullish(string().check(trim(), maxLength(63))),
	urutan: optional(_default(coerce.number().check(int32(), nonnegative()), 0))
});

export const LayananPublikUpdateSchema = partial(
	extend(LayananPublikCreateSchema, {
		status: optional(coerce.number().check(statusSchema)),
		urutan: coerce.number().check(int32(), nonnegative())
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
