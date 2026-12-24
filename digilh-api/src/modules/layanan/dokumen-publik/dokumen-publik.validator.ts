import {
	boolean,
	coerce,
	extend,
	int32,
	iso,
	maxLength,
	minLength,
	nullable,
	optional,
	partial,
	refine,
	strictObject,
	string,
	stringbool,
	superRefine,
	trim,
	uuidv7
} from 'zod/mini';

import { OffsetSchema, statusSchema } from '@core/validators/zod';

export const kategoriDokumenParamSchema = strictObject({ id: uuidv7() });

export const kategoriDokumenQuerySchema = extend(OffsetSchema, {
	status: optional(coerce.number().check(statusSchema))
});

export const createKategoriDokumenSchema = strictObject({
	nama: string().check(trim(), minLength(1), maxLength(127)),
	deskripsi: optional(nullable(string().check(trim(), maxLength(255)))),
	urutan: optional(coerce.number().check(int32())),
	status: optional(coerce.number().check(statusSchema))
});

export const updateKategoriDokumenSchema = partial(createKategoriDokumenSchema).check(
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

export const dokumenPublikParamSchema = strictObject({ id: uuidv7() });

const DokumenPublikFilterFields = {
	kategoriId: optional(uuidv7()),
	tahun: optional(string().check(trim(), maxLength(15))),
	apakahUnggulan: optional(
		stringbool({ truthy: ['true', '1', 'yes', 'y', 'on'], falsy: ['false', '0', 'no', 'n', 'off'] })
	),
	status: optional(coerce.number().check(statusSchema))
};

export const dokumenPublikQuerySchema = extend(OffsetSchema, DokumenPublikFilterFields);

export const createDokumenPublikSchema = strictObject({
	kategoriId: uuidv7(),
	judul: string().check(trim(), minLength(1), maxLength(255)),
	nomorDokumen: optional(nullable(string().check(trim(), maxLength(127)))),
	tahun: coerce.string().check(trim(), minLength(1), maxLength(15)),
	deskripsi: optional(nullable(string().check(trim()))),
	fileUrl: string().check(trim(), minLength(1), maxLength(511)),
	fileTipe: optional(nullable(string().check(trim(), maxLength(31)))),
	fileUkuran: optional(nullable(string().check(trim(), maxLength(63)))),
	fileSizeBytes: optional(nullable(coerce.number().check(int32()))),
	apakahUnggulan: optional(boolean()),
	publishedAt: optional(iso.datetime())
});

export const updateDokumenPublikSchema = partial(
	extend(createDokumenPublikSchema, { status: optional(coerce.number().check(statusSchema)) })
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
