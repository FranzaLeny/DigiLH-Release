import {
	_default,
	coerce,
	extend,
	int32,
	maximum,
	maxLength,
	minimum,
	minLength,
	number,
	optional,
	partial,
	positive,
	refine,
	strictObject,
	string,
	trim,
	uuidv7
} from 'zod/mini';

export const RkaPembiayaanParamSchema = strictObject({ id: uuidv7() });

export const RkaPembiayaanListQuerySchema = strictObject({
	page: _default(coerce.number().check(int32(), positive()), 1),
	limit: _default(coerce.number().check(int32(), positive(), maximum(100)), 50),
	jadwalId: uuidv7()
});

const RequiredFields = {
	volume: number().check(refine((val) => val > 0, 'Volume harus > 0')),
	satuan: string().check(trim(), minLength(1)),
	nilai: number().check(minimum(0))
};

const RkaPembiayaanFields = {
	tahun: int32().check(minimum(2000)),
	daerahId: uuidv7(),
	akunId: uuidv7(),
	unitId: uuidv7(),
	skpdId: uuidv7(),
	rkaSkpdId: uuidv7(),
	uraian: string().check(trim(), minLength(3), maxLength(500)),
	keterangan: optional(string().check(trim(), maxLength(500))),
	jadwalId: uuidv7()
};

export const RkaPembiayaanCreateSchema = strictObject({
	...RkaPembiayaanFields,
	...RequiredFields
});

export const RkaPembiayaanUpdateSchema = extend(
	partial(strictObject({ ...RkaPembiayaanFields })),
	RequiredFields
);
