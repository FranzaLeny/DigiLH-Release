import {
	coerce,
	int32,
	maximum,
	maxLength,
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

export const RkaSubGiatRinciKetParamSchema = strictObject({ id: uuidv7() });

export const RkaSubGiatRinciKetListQuerySchema = strictObject({
	rkaSubGiatAktifId: uuidv7(),
	page: optional(coerce.number().check(int32(), positive())),
	limit: optional(coerce.number().check(int32(), positive(), maximum(999))),
	search: OffsetSchemaShape.search,
	sort: OffsetSchemaShape.sort
});

const string511Schema = string().check(trim(), minLength(1), maxLength(511));

const numberIdSchema = int32().check(positive());

const RkaSubGiatRinciKetFields = {
	nama: string511Schema,
	rkaSubGiatId: uuidv7(),
	sipdKetSubBlId: nullish(numberIdSchema)
};

export const RkaSubGiatRinciKetCreateSchema = strictObject({ ...RkaSubGiatRinciKetFields });

export const RkaSubGiatRinciKetUpdateSchema = partial(
	strictObject({
		nama: RkaSubGiatRinciKetFields.nama,
		sipdKetSubBlId: RkaSubGiatRinciKetFields.sipdKetSubBlId
	})
).check(refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong'));
