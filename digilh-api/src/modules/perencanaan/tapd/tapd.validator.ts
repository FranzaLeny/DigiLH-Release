import {
	_default,
	array,
	coerce,
	int32,
	maximum,
	maxLength,
	minLength,
	optional,
	partial,
	positive,
	refine,
	strictObject,
	string,
	superRefine,
	trim,
	union,
	uuidv7
} from 'zod/mini';

import { asnNipSchema, statusSchema } from '@/core/validators/zod';

export const TapdParamSchema = strictObject({ id: uuidv7() });

export const TapdListQuerySchema = strictObject({
	page: _default(coerce.number().check(int32(), positive()), 1),
	limit: _default(coerce.number().check(int32(), positive(), maximum(100)), 10),
	tahun: optional(coerce.number().check(int32())),
	search: optional(string())
});

const AnggotaSchema = strictObject({
	nip: asnNipSchema,
	nama: string().check(trim(), minLength(3)),
	jabatan: string().check(trim(), minLength(1))
});

const TapdFieldSchema = {
	nama: string().check(trim(), minLength(3), maxLength(255)),
	tahun: optional(int32()),
	anggota: array(AnggotaSchema).check(minLength(1))
};

export const TapdCreateSchema = strictObject(TapdFieldSchema);

export const TapdUpdateSchema = partial(
	strictObject({ ...TapdFieldSchema, status: statusSchema })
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

const uuidOrArray = union([uuidv7(), array(uuidv7()).check(minLength(2))]);

export const TapdAssignSchema = strictObject({
	tapdId: uuidv7(),
	jadwalIds: optional(uuidOrArray),
	skpdIds: optional(uuidOrArray),
	rkaSkpdIds: optional(uuidOrArray)
}).check(
	superRefine((data, ctx) => {
		const { jadwalIds, skpdIds, rkaSkpdIds } = data;

		if (typeof jadwalIds === 'string') {
			if (!skpdIds?.length) {
				ctx.addIssue({ code: 'custom', message: 'SKPD wajib diisi jika jadwal ada' });
			}
		}

		if (Array.isArray(jadwalIds)) {
			if (!skpdIds || typeof skpdIds !== 'string') {
				ctx.addIssue({ code: 'custom', message: 'SKPD wajib berupa string jika jadwal berupa array' });
			}
		}

		if (rkaSkpdIds) {
			if (jadwalIds?.length || skpdIds?.length) {
				ctx.addIssue({
					code: 'custom',
					message: 'RKA SKPD tidak boleh diisi jika jadwal dan SKPD ada'
				});
			}
		}

		if (!jadwalIds?.length && !skpdIds?.length && !rkaSkpdIds?.length) {
			ctx.addIssue({ code: 'custom', message: 'Jadwal, SKPD, atau RKA SKPD harus diisi' });
		}
	})
);

export const TapdAnggotaListQuerySchema = strictObject({
	page: _default(coerce.number().check(int32(), positive()), 1),
	limit: _default(coerce.number().check(int32(), positive(), maximum(100)), 10),
	tapdId: optional(uuidv7()),
	search: optional(string())
});
