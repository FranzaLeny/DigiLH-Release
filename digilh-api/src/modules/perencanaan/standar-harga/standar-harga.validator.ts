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
	number,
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

export const StandarHargaParamSchema = strictObject({ id: uuidv7() });

export const StandarHargaListQuerySchema = partial(
	extend(OffsetSchema, {
		tahun: _default(coerce.number().check(int32(), positive()), getCurrentYear),
		kelompok: coerce.number().check(int32()),

		tipeStandarHarga: string(),
		kodeKelStandarHarga: string(),
		kodeStandarHarga: string(),
		akunId: uuidv7(),
		status: statusStringSchema,
		isSipd: coerce.number().check(int32())
	})
);

export const StandarHargaCountSchema = pick(StandarHargaListQuerySchema, {
	search: true,
	tahun: true,
	kelompok: true,
	tipeStandarHarga: true,
	kodeKelStandarHarga: true,
	kodeStandarHarga: true,
	akunId: true,
	status: true,
	isSipd: true
});

const StandarHargaFields = {
	kelompok: int32(),
	kodeKelStandarHarga: string().check(trim(), minLength(1), maxLength(63)),
	kodeStandarHarga: string().check(trim(), minLength(1), maxLength(63)),
	namaKelStandarHarga: string().check(trim(), minLength(1), maxLength(511)),
	namaStandarHarga: string().check(trim(), minLength(1), maxLength(511)),
	satuan: string().check(trim(), minLength(1), maxLength(63)),
	tahun: int32().check(positive()),
	tipeStandarHarga: string().check(trim(), minLength(1), maxLength(31)),
	isPdn: int32(),
	harga: number().check(nonnegative()),
	nilaiTkdn: number().check(nonnegative()),
	isSipd: int32(),
	spek: nullish(string().check(trim(), maxLength(511))),
	akunId: nullish(array(uuidv7())),
	sipdId: nullish(int32())
};

export const StandarHargaCreateSchema = strictObject({
	...StandarHargaFields,
	isPdn: _default(StandarHargaFields.isPdn, 1),
	isSipd: _default(StandarHargaFields.isSipd, 0),
	harga: _default(StandarHargaFields.harga, 0),
	nilaiTkdn: _default(StandarHargaFields.nilaiTkdn, 0),
	sipdId: _default(StandarHargaFields.sipdId, null)
});

export const StandarHargaUpdateSchema = partial(
	strictObject({ ...StandarHargaFields, akunId: array(uuidv7()), status: statusSchema })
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
