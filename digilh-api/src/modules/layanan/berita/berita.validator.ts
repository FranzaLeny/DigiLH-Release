import {
	_default,
	array,
	boolean,
	coerce,
	extend,
	int32,
	iso,
	maxLength,
	minLength,
	nullish,
	optional,
	partial,
	pick,
	record,
	refine,
	strictObject,
	string,
	stringbool,
	superRefine,
	trim,
	union,
	unknown,
	uuidv7
} from 'zod/mini';

import { STATUS } from '@/core/constants/status';
import { enumStatus, OffsetSchema, statusSchema } from '@/core/validators/zod';

export const status = enumStatus([STATUS.DRAFT, STATUS.PENDING, STATUS.PUBLISHED, STATUS.ARCHIVED]);

export const BeritaParamSchema = strictObject({ id: uuidv7() });

export const BeritaSlugParamSchema = strictObject({
	slug: string().check(trim(), minLength(1), maxLength(255))
});

const BeritaQuerySchema = strictObject({
	kategoriId: optional(uuidv7()),
	tag: optional(string().check(trim(), minLength(1), maxLength(50))),
	status: optional(status),
	apakahHeadline: optional(
		stringbool({ truthy: ['true', '1', 'yes', 'y', 'on'], falsy: ['false', '0', 'no', 'n', 'off'] })
	)
});

export const BeritaSearchSchema = extend(OffsetSchema, BeritaQuerySchema.shape);

export const BeritaCountSchema = pick(BeritaSearchSchema, {
	search: true,
	tag: true,
	status: true,
	kategoriId: true,
	apakahHeadline: true
});

const BeritaBaseFields = {
	kategoriId: uuidv7(),
	judul: string().check(trim(), minLength(1), maxLength(255)),
	ringkasan: string().check(trim(), minLength(1)),
	konten: record(string(), unknown()),
	tags: nullish(array(string().check(trim(), minLength(1), maxLength(50)))),
	gambarSampul: nullish(string().check(trim(), minLength(1), maxLength(511))),
	captionGambar: nullish(string().check(trim(), minLength(1), maxLength(255))),
	waktuBaca: nullish(string().check(trim(), maxLength(63))),
	lampiran: nullish(string().check(trim(), minLength(1), maxLength(511))),
	penulis: nullish(string().check(trim(), minLength(1), maxLength(127))),
	apakahHeadline: _default(boolean(), false),
	publishedAt: nullish(iso.datetime())
};

export const BeritaCreateSchema = strictObject(BeritaBaseFields);

export const BeritaUpdateSchema = partial(
	extend(BeritaCreateSchema, { status, apakahHeadline: optional(boolean()) })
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

export const KategoriBeritaParamSchema = strictObject({ id: uuidv7() });

export const KategoriBeritaSearchSchema = partial(
	extend(OffsetSchema, {
		status: union([
			coerce.number().check(statusSchema),
			array(coerce.number().check(statusSchema)).check(minLength(2))
		])
	})
);

const KategoriBeritaBaseFields = {
	nama: string().check(trim(), minLength(1), maxLength(127)),
	deskripsi: nullish(string().check(trim(), minLength(1), maxLength(255))),
	urutan: _default(coerce.number().check(int32()), 0)
};

export const KategoriBeritaCreateSchema = strictObject(KategoriBeritaBaseFields);

export const KategoriBeritaUpdateSchema = partial(
	extend(KategoriBeritaCreateSchema, {
		status: optional(coerce.number().check(statusSchema)),
		urutan: optional(coerce.number().check(int32()))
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

export const BeritaGenerateAiSchema = strictObject({
	namaKegiatan: string().check(
		trim(),
		minLength(3, 'Nama kegiatan minimal 3 karakter'),
		maxLength(255)
	),
	waktuTempat: nullish(string().check(trim(), maxLength(255))),
	penyelenggara: nullish(string().check(trim(), maxLength(255))),
	pejabatTokoh: nullish(string().check(trim(), maxLength(255))),
	tujuanAcara: nullish(string().check(trim(), maxLength(1000))),
	peserta: nullish(string().check(trim(), maxLength(500))),
	kutipanPimpinan: nullish(string().check(trim(), maxLength(1000))),
	tindakLanjut: nullish(string().check(trim(), maxLength(1000))),
	catatanTambahan: nullish(string().check(trim(), maxLength(1000)))
});
