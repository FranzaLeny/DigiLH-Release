import {
	array,
	extend,
	int32,
	maxLength,
	minLength,
	nullish,
	number,
	partial,
	pick,
	positive,
	refine,
	strictObject,
	string,
	trim,
	uuidv7
} from 'zod/mini';

import { OffsetSchema } from '@/core/validators/zod';

export const RkaGiatParamSchema = strictObject({ id: uuidv7() });

export const RkaGiatListQuerySchema = partial(extend(OffsetSchema, { jadwalId: uuidv7() }));

export const RkaGiatCountSchema = pick(RkaGiatListQuerySchema, { search: true, jadwalId: true });

const RkaGiatCapaianFields = {
	tolakUkur: nullish(string().check(trim(), minLength(1), maxLength(511))),
	target: nullish(string().check(trim(), minLength(1), maxLength(255))),
	satuan: nullish(string().check(trim(), minLength(1), maxLength(63))),
	targetTeks: nullish(string().check(trim(), minLength(1), maxLength(511))),
	kodeRpjm: nullish(string().check(trim(), minLength(1), maxLength(63))),
	sipdId: nullish(int32())
};
const RkaGiatCapaianInputSchema = strictObject(RkaGiatCapaianFields);

const RkaGiatHasilFields = {
	tolakUkur: nullish(string().check(trim(), minLength(1), maxLength(511))),
	target: nullish(number()),
	satuan: nullish(string().check(trim(), minLength(1), maxLength(63))),
	targetTeks: nullish(string().check(trim(), minLength(1), maxLength(511))),
	tolakUkurSub: nullish(string().check(trim(), minLength(1), maxLength(511))),
	targetSub: nullish(string().check(trim(), minLength(1), maxLength(255))),
	satuanSub: nullish(string().check(trim(), minLength(1), maxLength(63))),
	targetSubTeks: nullish(string().check(trim(), minLength(1), maxLength(511))),
	sipdId: nullish(int32())
};
const RkaGiatHasilInputSchema = strictObject(RkaGiatHasilFields);

const RkaGiatOutputFields = {
	tolakUkur: nullish(string().check(trim(), minLength(1), maxLength(511))),
	target: nullish(string().check(trim(), minLength(1), maxLength(255))),
	satuan: nullish(string().check(trim(), minLength(1), maxLength(63))),
	targetTeks: nullish(string().check(trim(), minLength(1), maxLength(511))),
	kodeRpjm: nullish(string().check(trim(), minLength(1), maxLength(63))),
	kodeRenstra: nullish(string().check(trim(), minLength(1), maxLength(63))),
	sipdId: nullish(int32())
};
const RkaGiatOutputInputSchema = strictObject(RkaGiatOutputFields);

const RkaGiatFields = {
	sipdBlId: nullish(int32().check(positive())),
	giatId: uuidv7(),
	kodeBl: nullish(string().check(trim(), minLength(1), maxLength(63))),
	sasaran: string().check(trim(), minLength(1), maxLength(511)),
	jadwalId: uuidv7()
};

export const RkaGiatCreateSchema = strictObject({
	...RkaGiatFields,
	capaian: nullish(array(RkaGiatCapaianInputSchema)),
	hasil: nullish(array(RkaGiatHasilInputSchema)),
	output: nullish(array(RkaGiatOutputInputSchema))
});

export const RkaGiatUpdateSchema = partial(
	strictObject({
		...RkaGiatFields,
		capaian: nullish(array(RkaGiatCapaianInputSchema)),
		hasil: nullish(array(RkaGiatHasilInputSchema)),
		output: nullish(array(RkaGiatOutputInputSchema))
	})
).check(refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong'));
