import {
	coerce,
	extend,
	maxLength,
	minLength,
	number,
	optional,
	partial,
	refine,
	strictObject,
	string,
	superRefine,
	trim,
	uuidv7
} from 'zod/mini';

import { latitudeSchema, longitudeSchema, OffsetSchema, statusSchema } from '@core/validators/zod';

export const labTitikPantauParamSchema = strictObject({ id: uuidv7() });

export const labTitikPantauCreateSchema = strictObject({
	nama: string().check(trim(), minLength(1), maxLength(127)),
	alamat: string().check(trim(), minLength(1), maxLength(255)),
	latitude: latitudeSchema,
	longitude: longitudeSchema
});

export const labTitikPantauUpdateSchema = partial(
	extend(labTitikPantauCreateSchema, { status: optional(number().check(statusSchema)) })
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

export const labTitikPantauQuerySchema = extend(OffsetSchema, {
	status: optional(coerce.number().check(statusSchema))
});
