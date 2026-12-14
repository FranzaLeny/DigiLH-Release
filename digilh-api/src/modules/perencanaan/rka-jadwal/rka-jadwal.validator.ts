import {
	_default,
	coerce,
	extend,
	int32,
	maxLength,
	minLength,
	nonnegative,
	nullish,
	partial,
	pick,
	positive,
	refine,
	strictObject,
	string,
	stringbool,
	trim,
	union,
	uuidv7
} from 'zod/mini';

import { getCurrentYear } from '@core/utils/date';
import { OffsetSchema, statusSchema, statusStringSchema } from '@/core/validators/zod';

export const RkaJadwalParamSchema = strictObject({ id: uuidv7() });

export const RkaJadwalListQuerySchema = partial(
	extend(OffsetSchema, {
		tahun: _default(coerce.number().check(int32(), positive()), getCurrentYear),
		isPerubahan: coerce.number().check(int32(), nonnegative()),
		isPeta: _default(stringbool(), false),
		tahapId: uuidv7(),
		status: statusStringSchema
	})
);

export const RkaJadwalCountSchema = pick(RkaJadwalListQuerySchema, {
	search: true,
	tahun: true,
	isPerubahan: true,
	tahapId: true,
	status: true
});

const RkaJadwalFields = {
	tahun: _default(int32().check(positive()), getCurrentYear),
	isPerubahan: int32().check(nonnegative()),
	geserKhusus: int32(),
	namaSubTahap: string().check(trim(), minLength(1), maxLength(255)),
	namaTahap: nullish(string().check(trim(), minLength(1), maxLength(255))),
	tahapId: uuidv7(),
	waktuMulai: coerce.date(),
	waktuSelesai: coerce.date(),
	sipdId: nullish(int32()),
	sipdJadwalPenatausahaanId: nullish(int32()),
	sipdJadwalPenatausahaan: nullish(string().check(trim(), minLength(1), maxLength(255)))
};

export const RkaJadwalCreateSchema = strictObject(RkaJadwalFields);

const RkaJadwalStatusUpdateSchema = strictObject({ status: statusSchema });
const RkaJadwalWaktuUpdateSchema = strictObject({ waktuSelesai: coerce.date() });

export const RkaJadwalUpdateSchema = union([
	RkaJadwalStatusUpdateSchema,
	RkaJadwalWaktuUpdateSchema,
	partial(strictObject(RkaJadwalFields)).check(
		refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong')
	)
]);

export const RkaJadwalActiveQuerySchema = strictObject({
	tahun: _default(coerce.number().check(int32(), positive()), getCurrentYear),
	isSipd: _default(coerce.number().check(int32(), nonnegative()), 1)
});
