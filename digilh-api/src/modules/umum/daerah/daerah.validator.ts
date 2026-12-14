import {
	_default,
	array,
	coerce,
	int32,
	minLength,
	nullish,
	optional,
	type output,
	partial,
	refine,
	strictObject,
	string,
	superRefine,
	trim,
	union,
	uuidv7
} from 'zod/mini';

import { OffsetSchemaShape, statusSchema, statusStringSchema } from '@/core/validators/zod';

export const DaerahParamSchema = strictObject({ id: uuidv7() });
const FilterFields = {
	level: _default(coerce.number().check(int32()), 2),
	propId: optional(uuidv7()),
	kabKotaId: optional(uuidv7()),
	camatId: optional(uuidv7()),
	status: optional(union([statusStringSchema, array(statusStringSchema)]))
};

const PaginationBase = strictObject({ ...OffsetSchemaShape, ...FilterFields });

const superRefineDaerahLevelParams = superRefine<Partial<output<typeof PaginationBase>>>(
	(data, ctx) => {
		const level = data.level;

		if (level === 2) {
			if (data.propId !== undefined) {
				ctx.addIssue({
					code: 'custom',
					path: ['propId'],
					message: 'Tingkat 2 tidak boleh mengirim propId'
				});
			}
		} else if (level === 3) {
			if (data.propId === undefined) {
				ctx.addIssue({ code: 'custom', path: ['propId'], message: 'Tingkat 3 wajib mengirim propId' });
			}
		} else if (level === 4) {
			if (data.propId === undefined) {
				ctx.addIssue({ code: 'custom', path: ['propId'], message: 'Tingkat 4 wajib mengirim propId' });
			}
			if (data.kabKotaId === undefined) {
				ctx.addIssue({
					code: 'custom',
					path: ['kabKotaId'],
					message: 'Tingkat 4 wajib mengirim kabKotaId'
				});
			}
		} else if (level === 5) {
			if (data.propId === undefined) {
				ctx.addIssue({ code: 'custom', path: ['propId'], message: 'Tingkat 5 wajib mengirim propId' });
			}
			if (data.kabKotaId === undefined) {
				ctx.addIssue({
					code: 'custom',
					path: ['kabKotaId'],
					message: 'Tingkat 5 wajib mengirim kabKotaId'
				});
			}
			if (data.camatId === undefined) {
				ctx.addIssue({
					code: 'custom',
					path: ['camatId'],
					message: 'Tingkat 5 wajib mengirim camatId'
				});
			}
		}
	}
);

export const PaginationSchema = PaginationBase.check(superRefineDaerahLevelParams);

export const DaerahCountSchema = strictObject({
	...FilterFields,
	level: optional(coerce.number().check(int32()))
}).check(superRefineDaerahLevelParams);

const DaerahFields = {
	namaDaerah: string().check(trim(), minLength(1)),
	level: int32(),
	propId: nullish(uuidv7()),
	kabKotaId: nullish(uuidv7()),
	camatId: nullish(uuidv7()),
	lurahId: nullish(uuidv7()),
	sipdIdProp: nullish(int32()),
	sipdIdKabKota: nullish(int32()),
	sipdIdCamat: nullish(int32()),
	sipdIdLurah: nullish(int32()),
	isDesa: int32()
};

export const DaerahCreateSchema = strictObject({
	...DaerahFields,
	propId: _default(DaerahFields.propId, null),
	kabKotaId: _default(DaerahFields.kabKotaId, null),
	camatId: _default(DaerahFields.camatId, null),
	lurahId: _default(DaerahFields.lurahId, null),
	sipdIdProp: _default(DaerahFields.sipdIdProp, null),
	sipdIdKabKota: _default(DaerahFields.sipdIdKabKota, null),
	sipdIdCamat: _default(DaerahFields.sipdIdCamat, null),
	sipdIdLurah: _default(DaerahFields.sipdIdLurah, null),
	isDesa: _default(DaerahFields.isDesa, 0)
});

export const DaerahUpdateSchema = partial(
	strictObject({ ...DaerahFields, status: statusSchema })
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
