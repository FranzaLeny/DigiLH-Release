import {
	_default,
	coerce,
	int32,
	maximum,
	maxLength,
	minimum,
	minLength,
	nullish,
	optional,
	partial,
	positive,
	refine,
	strictObject,
	string,
	trim,
	uuidv7
} from 'zod/mini';

import { OffsetSchemaShape } from '@/core/validators/zod';
export const RkaSubGiatRinciKelompokParamSchema = strictObject({ id: uuidv7() });

export const RkaSubGiatRinciKelompokListQuerySchema = strictObject({
	rkaSubGiatAktifId: uuidv7(),
	page: optional(coerce.number().check(int32(), positive())),
	limit: optional(coerce.number().check(int32(), positive(), maximum(999))),
	search: OffsetSchemaShape.search,
	sort: OffsetSchemaShape.sort
});

const string511Schema = string().check(trim(), minLength(1), maxLength(511));
const string255Schema = string().check(trim(), minLength(1), maxLength(255));

const numberIdSchema = int32().check(positive());
const isPaketSchema = int32().check(minimum(0), maximum(10));

const RkaSubGiatRinciKelompokFields = {
	nama: string511Schema,
	isPaket: isPaketSchema,
	namaJenisBarjas: nullish(string255Schema),
	namaMetodeBarjas: nullish(string255Schema),

	rkaSubGiatId: uuidv7(),

	sipdId: nullish(numberIdSchema),
	sipdDanaId: nullish(numberIdSchema),
	sipdJenisBarjasId: nullish(numberIdSchema),
	sipdMetodeBarjasId: nullish(numberIdSchema)
};

export const RkaSubGiatRinciKelompokCreateSchema = strictObject({
	...RkaSubGiatRinciKelompokFields,
	isPaket: _default(isPaketSchema, 0)
});

export const RkaSubGiatRinciKelompokUpdateSchema = partial(
	strictObject({
		nama: RkaSubGiatRinciKelompokFields.nama,
		isPaket: RkaSubGiatRinciKelompokFields.isPaket,
		namaJenisBarjas: RkaSubGiatRinciKelompokFields.namaJenisBarjas,
		namaMetodeBarjas: RkaSubGiatRinciKelompokFields.namaMetodeBarjas,
		sipdId: RkaSubGiatRinciKelompokFields.sipdId,
		sipdDanaId: RkaSubGiatRinciKelompokFields.sipdDanaId,
		sipdJenisBarjasId: RkaSubGiatRinciKelompokFields.sipdJenisBarjasId,
		sipdMetodeBarjasId: RkaSubGiatRinciKelompokFields.sipdMetodeBarjasId
	})
).check(refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong'));
