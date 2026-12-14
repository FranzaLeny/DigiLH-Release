import {
	_default,
	enum as _enum,
	array,
	coerce,
	extend,
	int32,
	maxLength,
	minLength,
	nullish,
	partial,
	pick,
	positive,
	refine,
	strictObject,
	string,
	superRefine,
	trim,
	union,
	uuidv7
} from 'zod/mini';

import { KATEGORI_SURAT } from '@core/constants/surat';
import { getCurrentYear } from '@core/utils/date';
import { OffsetSchema, statusSchema } from '@core/validators/zod';

const kategoriSuratSchema = _enum(KATEGORI_SURAT);

export const SuratKlasifikasiParamSchema = strictObject({ id: uuidv7() });

export const PaginationSchema = partial(
	extend(OffsetSchema, {
		tahun: _default(coerce.number().check(int32(), positive()), getCurrentYear),
		status: union([
			coerce.number().check(statusSchema),
			array(coerce.number().check(statusSchema)).check(minLength(2))
		]),
		kategori: union([kategoriSuratSchema, array(kategoriSuratSchema).check(minLength(2))])
	})
);

export const SuratKlasifikasiCountSchema = pick(PaginationSchema, {
	search: true,
	status: true,
	kategori: true
});

const SuratKlasifikasiFields = {
	kode: string().check(trim(), minLength(1), maxLength(63)),
	nama: string().check(trim(), minLength(1), maxLength(255)),
	keterangan: nullish(string().check(trim(), minLength(1), maxLength(511))),
	kodefikasi: nullish(string().check(trim(), minLength(1), maxLength(63))),
	pertimbangan: nullish(string().check(trim(), minLength(1), maxLength(511))),
	parentId: nullish(uuidv7()),
	kategori: array(kategoriSuratSchema)
};

export const SuratKlasifikasiCreateSchema = strictObject({
	...SuratKlasifikasiFields,
	keterangan: _default(SuratKlasifikasiFields.keterangan, null),
	kodefikasi: _default(SuratKlasifikasiFields.kodefikasi, null),
	pertimbangan: _default(SuratKlasifikasiFields.pertimbangan, null),
	parentId: _default(SuratKlasifikasiFields.parentId, null),
	kategori: _default(SuratKlasifikasiFields.kategori, ['SURAT-KELUAR'])
});

export const SuratKlasifikasiUpdateSchema = partial(
	strictObject({ ...SuratKlasifikasiFields, status: statusSchema })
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
