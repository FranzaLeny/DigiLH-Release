import {
	_default,
	array,
	coerce,
	enum as enum_,
	extend,
	int32,
	maximum,
	maxLength,
	minimum,
	minLength,
	nonnegative,
	nullish,
	partial,
	pick,
	refine,
	strictObject,
	string,
	superRefine,
	trim,
	union,
	uuidv7
} from 'zod/mini';

import { getCurrentYear } from '@core/utils/date';
import { OffsetSchema, statusSchema } from '@/core/validators/zod';

export const SkpdParamSchema = strictObject({ id: uuidv7() });

export const SKPD_USED_BY_VALUES = [
	'spj',
	'rak',
	'rka-sub-kegiatan',
	'surat-keluar',
	'surat-masuk',
	'surat-pengantar',
	'perjalanan-dinas',
	'nota-dinas-pd',
	'penomoran',
	'pegawai',
	'presensi',
	'kop-surat'
] as const;

const enumUsedBy = enum_(SKPD_USED_BY_VALUES);

export const PaginationSchema = partial(
	extend(OffsetSchema, {
		isSkpd: coerce.number().check(int32(), nonnegative()),
		isSubUnit: coerce.number().check(int32(), nonnegative()),
		skpdId: uuidv7(),
		isDefault: coerce.number().check(int32()),
		usedBy: union([enumUsedBy, array(enumUsedBy).check(minLength(1))]),
		usedByMode: enum_(['any', 'all']),
		status: union([
			coerce.number().check(statusSchema),
			array(coerce.number().check(statusSchema)).check(minLength(2))
		])
	})
);

export const SkpdCountSchema = pick(PaginationSchema, {
	search: true,
	status: true,
	isSkpd: true,
	skpdId: true,
	isSubUnit: true,
	isDefault: true,
	usedBy: true,
	usedByMode: true
});

export const SkpdPrerequisitesQuerySchema = strictObject({
	tahun: _default(coerce.number().check(int32(), nonnegative()), getCurrentYear)
});

const enumRelation = enum_(['subSkpd']);

export const SkpdFindOneQuerySchema = partial(
	strictObject({ include: union([enumRelation, array(enumRelation).check(minLength(2))]) })
);

const SkpdFields = {
	kode: string().check(trim(), minLength(1), maxLength(63)),
	nama: string().check(trim(), minLength(1), maxLength(255)),
	skpdId: nullish(uuidv7()),
	singkatan: nullish(string().check(trim(), minLength(1), maxLength(63))),
	isSkpd: int32().check(minimum(0), maximum(1)),
	isSubUnit: int32().check(minimum(0), maximum(1))
};

export const SkpdCreateSchema = strictObject({
	...SkpdFields,
	skpdId: _default(SkpdFields.skpdId, null),
	singkatan: _default(SkpdFields.singkatan, null),
	isSkpd: _default(SkpdFields.isSkpd, 0),
	isSubUnit: _default(SkpdFields.isSubUnit, 0)
}).check(
	superRefine((data, ctx) => {
		if (data.isSkpd === 1 && data.isSubUnit === 1) {
			ctx.addIssue({
				code: 'custom',
				path: ['isSubUnit'],
				message: 'SKPD (PA) tidak boleh sekaligus menjadi Unit Organisasi'
			});
		}
		if (data.isSkpd === 1 && data.skpdId) {
			ctx.addIssue({
				code: 'custom',
				path: ['skpdId'],
				message: 'SKPD (PA) tidak boleh memiliki SKPD induk'
			});
		}
		if (data.isSkpd === 0 && !data.skpdId) {
			ctx.addIssue({
				code: 'custom',
				path: ['skpdId'],
				message: 'SKPD induk wajib diisi untuk Sub SKPD atau Unit Organisasi'
			});
		}
	})
);

export const SkpdUpdateSchema = partial(
	strictObject({ ...SkpdFields, status: statusSchema, isDefault: int32() })
).check(
	refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong'),
	superRefine((data, ctx) => {
		const hasStatus = data.status !== undefined;
		const hasDefault = data.isDefault !== undefined;

		const hasOtherField = Object.entries(data).some(
			([key, value]) => key !== 'status' && key !== 'isDefault' && value !== undefined
		);

		if (hasStatus && (hasDefault || hasOtherField)) {
			ctx.addIssue({
				code: 'custom',
				message: 'Pembaruan status tidak boleh digabung dengan bidang lain'
			});
		}
		if (hasDefault && (hasStatus || hasOtherField)) {
			ctx.addIssue({
				code: 'custom',
				message: 'Pembaruan isDefault tidak boleh digabung dengan bidang lain'
			});
		}
	})
);
