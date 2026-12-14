import {
	_default,
	omit as _omit,
	array,
	coerce,
	int32,
	maximum,
	maxLength,
	minLength,
	nonnegative,
	nullish,
	optional,
	type output,
	partial,
	positive,
	refine,
	strictObject,
	string,
	superRefine,
	trim,
	uuidv7,
	type ZodMiniNumber,
	type ZodMiniOptional,
	type ZodMiniString
} from 'zod/mini';

import { getCurrentYear } from '@core/utils/date';
import { OffsetSchemaShape } from '@/core/validators/zod';

import { FILTER_AKUN_KEYS, FLAG_FIELDS } from './akun.constants';

export const AkunParamSchema = strictObject({ id: uuidv7() });

const FlagSchemas = FLAG_FIELDS.reduce(
	(acc, field) => {
		acc[field] = optional(coerce.number().check(int32(), nonnegative()));
		return acc;
	},
	{} as Record<(typeof FLAG_FIELDS)[number], ZodMiniOptional<ZodMiniNumber<unknown>>>
);

type FilterAkunValidatorMap = {
	[K in Exclude<(typeof FILTER_AKUN_KEYS)[number], 'setLokus'>]: ZodMiniOptional<
		ZodMiniNumber<unknown>
	>;
};
const JenisAkunSchema = FILTER_AKUN_KEYS.reduce(
	(acc, field) => {
		if (field === 'setLokus') {
			acc[field] = optional(string().check(minLength(1), maxLength(63)));
		} else {
			acc[field] = optional(coerce.number().check(int32(), nonnegative()));
		}
		return acc;
	},
	{} as FilterAkunValidatorMap & { setLokus: ZodMiniOptional<ZodMiniString<unknown>> }
);

const AkunFilterSchema = strictObject({
	...OffsetSchemaShape,
	...FlagSchemas,
	...JenisAkunSchema,
	limit: _default(coerce.number().check(int32(), positive(), maximum(5000)), 10),
	level: optional(coerce.number().check(int32(), positive(), maximum(7))),
	parentId: optional(uuidv7()),
	maxLevel: optional(coerce.number().check(int32(), positive(), maximum(7))),
	minLevel: optional(coerce.number().check(int32(), positive(), maximum(7))),
	tahun: _default(coerce.number().check(int32(), positive()), getCurrentYear)
});

const superRefineFilter = superRefine<Partial<output<typeof AkunFilterSchema>>>((data, ctx) => {
	if (data.maxLevel && data.minLevel && data.maxLevel < data.minLevel) {
		ctx.addIssue({
			code: 'custom',
			message: 'maxLevel must be greater than or equal to minLevel',
			path: ['maxLevel']
		});
	}
	const onlyOneKeys = FILTER_AKUN_KEYS.filter((key) => data[key] !== undefined);
	if (onlyOneKeys.length > 1) {
		ctx.addIssue({
			code: 'custom',
			message: `Hanya salah satu dari bidang berikut yang boleh diisi: ${onlyOneKeys.join(', ')}`
		});
	}
});

export const AkunListQuerySchema = AkunFilterSchema.check(superRefineFilter);

export const AkunCountSchema = _omit(AkunFilterSchema, {
	limit: true,
	page: true,
	sort: true
}).check(superRefineFilter);

const AkunFields = {
	kodeAkun: string().check(trim(), minLength(1), maxLength(63)),
	namaAkun: string().check(trim(), minLength(1), maxLength(511)),
	level: int32().check(positive(), maximum(7)),
	parentId: nullish(uuidv7()),
	deskripsi: nullish(string().check(trim(), minLength(1), maxLength(255))),
	sipdId: nullish(int32().check(positive())),
	sipdDaerahId: nullish(int32().check(positive())),
	sipdJnsDanaId: nullish(int32().check(positive())),

	isBagiHasil: optional(int32().check(nonnegative())),
	isBankeuKhusus: optional(int32().check(nonnegative())),
	isBankeuUmum: optional(int32().check(nonnegative())),
	isBarjas: optional(int32().check(nonnegative())),
	isBl: optional(int32().check(nonnegative())),
	isBos: optional(int32().check(nonnegative())),
	isBtt: optional(int32().check(nonnegative())),
	isBunga: optional(int32().check(nonnegative())),
	isGajiAsn: optional(int32().check(nonnegative())),
	isHibahBrg: optional(int32().check(nonnegative())),
	isHibahUang: optional(int32().check(nonnegative())),
	isLocked: optional(int32().check(nonnegative())),
	isModalTanah: optional(int32().check(nonnegative())),
	isPembiayaan: optional(int32().check(nonnegative())),
	isPendapatan: optional(int32().check(nonnegative())),
	isSosialBrg: optional(int32().check(nonnegative())),
	isSosialUang: optional(int32().check(nonnegative())),
	isSubsidi: optional(int32().check(nonnegative())),
	isTkdn: optional(int32().check(nonnegative())),
	setInput: optional(int32().check(nonnegative())),
	setKabKota: optional(int32().check(nonnegative())),
	setLokus: optional(string().check(minLength(1), maxLength(63))),
	setProv: optional(int32().check(nonnegative())),
	setPerjadin: optional(int32().check(nonnegative())),
	tahun: optional(array(int32().check(positive())))
};

export const AkunCreateSchema = strictObject(AkunFields);

export const AkunUpdateSchema = partial(strictObject(AkunFields)).check(
	refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong')
);
