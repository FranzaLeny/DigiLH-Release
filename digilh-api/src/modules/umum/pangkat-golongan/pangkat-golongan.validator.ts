import {
	_default,
	array,
	coerce,
	extend,
	maxLength,
	minLength,
	nullish,
	partial,
	pick,
	refine,
	strictObject,
	string,
	superRefine,
	trim,
	union
} from 'zod/mini';

import { OffsetSchema, statusSchema } from '@/core/validators/zod';

export const PangkatGolonganParamSchema = strictObject({ kode: string().check(maxLength(15)) });

export const PaginationSchema = partial(
	extend(OffsetSchema, {
		status: union([
			coerce.number().check(statusSchema),
			array(coerce.number().check(statusSchema)).check(minLength(2))
		])
	})
);

export const PangkatGolonganCountSchema = pick(PaginationSchema, { search: true, status: true });

const PangkatGolonganFields = {
	kode: string().check(trim(), minLength(1), maxLength(15)),
	pangkat: nullish(string().check(trim(), minLength(1), maxLength(63))),
	golongan: string().check(trim(), minLength(1), maxLength(63)),
	ruang: nullish(string().check(trim(), minLength(1), maxLength(63))),
	keterangan: nullish(string().check(trim(), maxLength(255)))
};

export const PangkatGolonganCreateSchema = strictObject({
	...PangkatGolonganFields,
	pangkat: _default(PangkatGolonganFields.pangkat, null),
	ruang: _default(PangkatGolonganFields.ruang, null),
	keterangan: _default(PangkatGolonganFields.keterangan, null)
});

export const PangkatGolonganUpdateSchema = partial(
	strictObject({ ...PangkatGolonganFields, status: statusSchema })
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
