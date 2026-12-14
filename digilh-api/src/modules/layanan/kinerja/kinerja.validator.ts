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

export const kinerjaParamSchema = strictObject({ id: uuidv7() });

export const kinerjaCreateSchema = strictObject({
	kode: string().check(trim(), minLength(1), maxLength(63)),
	judul: string().check(trim(), minLength(1), maxLength(127)),
	deskripsi: string().check(trim(), minLength(1)),
	nilai: string().check(trim(), minLength(1), maxLength(63)),
	nilaiNumerik: optional(nullable(string().check(trim()))),
	satuan: string().check(trim(), minLength(1), maxLength(31)),
	statusLabel: string().check(trim(), minLength(1), maxLength(63)),
	statusColor: optional(string().check(trim(), maxLength(31))),
	targetNilai: optional(nullable(string().check(trim(), maxLength(63)))),
	periode: string().check(trim(), minLength(1), maxLength(127)),
	sumberData: optional(string().check(trim(), maxLength(255))),
	urutan: optional(coerce.number().check(int32()))
});

export const kinerjaUpdateSchema = partial(
	extend(kinerjaCreateSchema, { status: optional(coerce.number().check(statusSchema)) })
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

export const kinerjaQuerySchema = extend(OffsetSchema, {
	status: optional(coerce.number().check(statusSchema))
});
