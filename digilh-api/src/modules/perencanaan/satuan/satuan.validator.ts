import {
	_default,
	extend,
	int32,
	maxLength,
	minLength,
	nullish,
	number,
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

export const SatuanParamSchema = strictObject({ id: uuidv7() });

export const SatuanListQuerySchema = partial(extend(OffsetSchema, { status: statusStringSchema }));

export const SatuanCountSchema = pick(SatuanListQuerySchema, { search: true, status: true });

const SatuanFields = {
	sipdId: nullish(number().check(int32())),
	namaSatuan: string().check(trim(), minLength(1), maxLength(255))
};

export const SatuanCreateSchema = strictObject({
	...SatuanFields,
	sipdId: _default(SatuanFields.sipdId, null)
});

export const SatuanUpdateSchema = partial(
	strictObject({ ...SatuanFields, status: statusSchema })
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
