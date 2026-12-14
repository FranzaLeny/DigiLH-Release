import {
	_default,
	extend,
	maxLength,
	minLength,
	nullish,
	partial,
	pick,
	refine,
	strictObject,
	string,
	superRefine,
	trim,
	uuidv7
} from 'zod/mini';

import { OffsetSchema, statusSchema, statusStringSchema } from '@/core/validators/zod';

export const TahapanParamSchema = strictObject({ id: uuidv7() });

export const TahapanListQuerySchema = partial(extend(OffsetSchema, { status: statusStringSchema }));

export const TahapanCountSchema = pick(TahapanListQuerySchema, { search: true, status: true });

const TahapanFields = {
	namaTahap: string().check(trim(), minLength(1), maxLength(255)),
	statusTahap: nullish(string().check(trim(), minLength(1), maxLength(63))),
	tipeTahap: nullish(string().check(trim(), minLength(1), maxLength(63)))
};

export const TahapanCreateSchema = strictObject({
	...TahapanFields,
	statusTahap: _default(TahapanFields.statusTahap, null),
	tipeTahap: _default(TahapanFields.tipeTahap, null)
});

export const TahapanUpdateSchema = partial(
	strictObject({ ...TahapanFields, status: statusSchema })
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
