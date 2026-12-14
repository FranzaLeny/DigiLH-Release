import {
	coerce,
	extend,
	int32,
	maxLength,
	minLength,
	nullable,
	optional,
	partial,
	refine,
	strictObject,
	string,
	superRefine,
	trim,
	uuidv7
} from 'zod/mini';

import { OffsetSchema, statusSchema } from '@core/validators/zod';

export const programParamSchema = strictObject({ id: uuidv7() });

export const programSlugParamSchema = strictObject({
	slug: string().check(trim(), minLength(1), maxLength(255))
});

export const programCreateSchema = strictObject({
	judul: string().check(trim(), minLength(1), maxLength(255)),
	kategori: string().check(trim(), minLength(1), maxLength(127)),
	highlight: string().check(trim(), minLength(1), maxLength(127)),
	ringkasan: string().check(trim(), minLength(1)),
	deskripsi: optional(nullable(string().check(trim()))),
	gambarSampul: optional(nullable(string().check(trim(), minLength(1), maxLength(511)))),
	targetWilayah: optional(nullable(string().check(trim(), maxLength(255)))),
	urutan: optional(coerce.number().check(int32()))
});

export const programUpdateSchema = partial(
	extend(programCreateSchema, { status: optional(coerce.number().check(statusSchema)) })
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

export const programQuerySchema = extend(OffsetSchema, {
	status: optional(coerce.number().check(statusSchema)),
	kategori: optional(string().check(trim(), maxLength(127)))
});
