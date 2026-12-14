import {
	array,
	coerce,
	extend,
	iso,
	maxLength,
	minLength,
	nullish,
	number,
	optional,
	partial,
	refine,
	strictObject,
	string,
	superRefine,
	trim,
	uuidv7
} from 'zod/mini';

import {
	biayaSchema,
	latitudeSchema,
	longitudeSchema,
	OffsetSchema,
	statusSchema
} from '@core/validators/zod';

export const labPermohonanParamSchema = strictObject({ id: uuidv7() });

export const labPermohonanParameterItemSchema = strictObject({
	parameterId: uuidv7(),
	metodeId: uuidv7(),
	namaParameter: string().check(trim(), minLength(1), maxLength(127)),
	satuan: string().check(trim(), minLength(1), maxLength(31)),
	metode: string().check(trim(), minLength(1), maxLength(127)),
	biaya: biayaSchema,
	dasarHukumBiaya: nullish(string().check(trim(), maxLength(255)))
});

export const labPermohonanCreateSchema = strictObject({
	jenis: string().check(trim(), minLength(1), maxLength(31)),
	tanggal: iso.date(),
	namaPemohon: string().check(trim(), minLength(1), maxLength(127)),
	kontakPemohon: string().check(trim(), minLength(1), maxLength(63)),
	alamatPemohon: nullish(string().check(trim(), maxLength(255))),
	titikPantauId: nullish(uuidv7()),
	namaLokasi: string().check(trim(), minLength(1), maxLength(127)),
	alamatLokasi: string().check(trim(), minLength(1), maxLength(255)),
	latitude: latitudeSchema,
	longitude: longitudeSchema,
	catatan: nullish(string().check(trim())),
	parameter: array(labPermohonanParameterItemSchema).check(minLength(1))
});

export const labPermohonanUpdateSchema = partial(
	extend(labPermohonanCreateSchema, { status: optional(number().check(statusSchema)) })
).check(
	refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong'),
	superRefine((data, ctx) => {
		const hasStatus = data.status !== undefined;

		const hasContent = Object.keys(data).some((k) => k !== 'status');

		if (hasStatus && hasContent && data.status !== undefined) {
			ctx.addIssue({
				code: 'custom',
				message: 'Pembaruan status sistem tidak boleh digabung dengan perubahan konten transaksi'
			});
		}
	})
);

export const labPermohonanQuerySchema = extend(OffsetSchema, {
	status: optional(coerce.number().check(statusSchema)),
	jenis: optional(string().check(trim(), maxLength(31)))
});
