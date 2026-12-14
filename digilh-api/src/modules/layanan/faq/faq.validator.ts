import {
	coerce,
	extend,
	int32,
	maxLength,
	minLength,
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

export const faqParamSchema = strictObject({ id: uuidv7() });

export const faqCreateSchema = strictObject({
	kategori: optional(string().check(trim(), minLength(1), maxLength(127))),
	pertanyaan: string().check(trim(), minLength(1)),
	jawaban: string().check(trim(), minLength(1)),
	urutan: optional(coerce.number().check(int32()))
});

export const faqUpdateSchema = partial(
	extend(faqCreateSchema, { status: optional(coerce.number().check(statusSchema)) })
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

export const faqQuerySchema = extend(OffsetSchema, {
	status: optional(coerce.number().check(statusSchema)),
	kategori: optional(string().check(trim(), maxLength(127)))
});
