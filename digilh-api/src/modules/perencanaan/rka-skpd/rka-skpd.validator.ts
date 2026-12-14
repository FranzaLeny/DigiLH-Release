import {
	_default,
	coerce,
	type input,
	int32,
	maximum,
	maxLength,
	minimum,
	nullish,
	number,
	omit,
	optional,
	partial,
	positive,
	refine,
	strictObject,
	string,
	uuidv7
} from 'zod/mini';

import { getCurrentYear } from '@/core/utils/date';

export const RkaSkpdParamSchema = strictObject({ id: uuidv7() });

export const RkaSkpdListQuerySchema = strictObject({
	page: _default(coerce.number().check(int32(), positive()), 1),
	limit: _default(coerce.number().check(int32(), positive(), maximum(100)), 10),
	search: optional(string()),
	jadwalId: optional(uuidv7()),
	tahun: _default(coerce.number().check(int32(), positive()), getCurrentYear())
}).check(
	refine(
		(data) => data.jadwalId !== undefined || data.tahun !== undefined,
		'Harus mengirimkan tahun atau jadwalId'
	)
);

const RkaSkpdFields = {
	tahun: int32().check(minimum(2000)),
	daerahId: uuidv7(),
	skpdId: uuidv7(),
	unitId: uuidv7(),
	tapdId: nullish(uuidv7()),
	batasanPagu: number().check(minimum(0)),
	jadwalId: uuidv7()
};

export const RkaSkpdCreateSchema = strictObject(RkaSkpdFields);

export const RkaSkpdUpdateSchema = partial(
	omit(strictObject(RkaSkpdFields), {
		tahun: true,
		daerahId: true,
		skpdId: true,
		unitId: true,
		jadwalId: true
	})
).check(refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong'));

export type RkaSkpdUpdateInput = input<typeof RkaSkpdUpdateSchema>;

export const RkaSkpdKepalaFields = {
	kepalaSkpdPegawaiId: nullish(uuidv7()),
	jabatanKepalaSkpd: string().check(maxLength(127)),
	namaKepalaSkpd: string().check(maxLength(127)),
	nipKepalaSkpd: string().check(maxLength(63)),
	pangkatKepalaSkpd: string().check(maxLength(127))
};

export const RkaSkpdKepalaCreateSchema = strictObject({
	skpdId: optional(uuidv7()),
	subSkpdId: optional(uuidv7()),
	...RkaSkpdKepalaFields
}).check(
	refine(
		(data) => data.skpdId !== undefined || data.subSkpdId !== undefined,
		'Harus memilih skpdId atau subSkpdId'
	)
);

export const RkaSkpdKepalaUpdateSchema = partial(strictObject(RkaSkpdKepalaFields)).check(
	refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong')
);

export const RkaSkpdKepalaGetQuerySchema = strictObject({
	skpdId: optional(uuidv7()),
	subSkpdId: optional(uuidv7())
});

export type RkaSkpdKepalaCreateInput = input<typeof RkaSkpdKepalaCreateSchema>;
export type RkaSkpdKepalaUpdateInput = input<typeof RkaSkpdKepalaUpdateSchema>;
export type RkaSkpdKepalaGetQueryInput = input<typeof RkaSkpdKepalaGetQuerySchema>;
