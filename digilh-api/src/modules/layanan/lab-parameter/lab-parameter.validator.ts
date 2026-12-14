import {
	enum as _enum,
	coerce,
	extend,
	int32,
	maxLength,
	minLength,
	nullish,
	optional,
	partial,
	pipe,
	refine,
	strictObject,
	string,
	superRefine,
	transform,
	trim,
	uuidv7
} from 'zod/mini';

import { biayaSchema, OffsetSchema, statusSchema } from '@core/validators/zod';
import { parseNumberFormat, parseRange } from '@/core/utils/number';

export const labParameterParamSchema = strictObject({ id: uuidv7() });

export const labMetodeParamSchema = strictObject({ id: uuidv7(), metodeId: uuidv7() });

export const labBakuMutuParamSchema = strictObject({ id: uuidv7(), bakuMutuId: uuidv7() });

const ensureNoStatusWithOtherFields = (
	data: Record<string, unknown>,
	ctx: { addIssue: (issue: { code: 'custom'; message: string }) => void }
): boolean => {
	const hasStatus = data.status !== undefined;
	const hasOtherField = Object.entries(data).some(
		([key, value]) => key !== 'status' && value !== undefined
	);
	if (hasStatus && hasOtherField) {
		ctx.addIssue({
			code: 'custom',
			message: 'Pembaruan status tidak boleh digabung dengan bidang lain'
		});
		return false;
	}
	return true;
};

export const labMetodeCreateSchema = strictObject({
	namaMetode: string().check(trim(), minLength(1), maxLength(127)),
	biaya: biayaSchema,
	dasarHukumBiaya: nullish(string().check(trim(), maxLength(255))),
	instruksiKerjaDokumenId: nullish(uuidv7()),
	keterangan: nullish(string().check(trim()))
});

export const labMetodeUpdateSchema = partial(
	extend(labMetodeCreateSchema, { status: optional(coerce.number().check(statusSchema)) })
).check(
	refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong'),
	superRefine((data, ctx) => {
		ensureNoStatusWithOtherFields(data, ctx);
	})
);

const labBakuMutuBaseSchema = strictObject({
	nomorRegulasi: nullish(string().check(trim(), maxLength(127))),
	bakuMutu: nullish(string().check(trim(), maxLength(127))),
	jenisRumus: _enum(['do', 'linear', 'range', 'none']),
	keterangan: nullish(string().check(trim()))
});

export const validateBakuMutuFormat = (
	jenisRumus: 'do' | 'linear' | 'range' | 'none',
	bakuMutu?: string | null
): string | null => {
	const bakuMutuText = typeof bakuMutu === 'string' ? bakuMutu.trim() : '';
	if (!bakuMutuText.length) {
		return jenisRumus === 'none'
			? 'Baku mutu wajib diisi saat jenis rumus none'
			: 'Baku mutu wajib diisi';
	}

	if (jenisRumus === 'linear' || jenisRumus === 'do') {
		if (parseNumberFormat(bakuMutuText) === null) {
			return 'Baku mutu harus berupa angka yang valid untuk rumus linear atau do';
		}
		return null;
	}

	if (jenisRumus === 'range' && bakuMutuText !== '-') {
		const range = parseRange(bakuMutuText);
		if (!range) {
			return 'Baku mutu harus berupa angka dengan format X - Y atau "-" untuk rumus range';
		}
	}

	return null;
};

const validateBakuMutuRumus = (
	data: { jenisRumus?: 'do' | 'linear' | 'range' | 'none'; bakuMutu?: string | null },
	ctx: { addIssue: (issue: { code: 'custom'; message: string; path?: string[] }) => void }
) => {
	const bakuMutuText = typeof data.bakuMutu === 'string' ? data.bakuMutu.trim() : '';
	const hasBakuMutu = bakuMutuText.length > 0;
	const rumus = data.jenisRumus;

	if (!rumus) {
		if (data.bakuMutu !== undefined && !hasBakuMutu) {
			ctx.addIssue({ code: 'custom', message: 'Baku mutu wajib diisi', path: ['bakuMutu'] });
		}
		return;
	}

	const errMessage = validateBakuMutuFormat(rumus, data.bakuMutu);
	if (errMessage) {
		ctx.addIssue({ code: 'custom', message: errMessage, path: ['bakuMutu'] });
	}
};

export const labBakuMutuCreateSchema = pipe(
	labBakuMutuBaseSchema.check(
		superRefine((data, ctx) => {
			validateBakuMutuRumus(data, ctx);
		})
	),
	transform((data) => ({ ...data, bakuMutu: data.bakuMutu ? data.bakuMutu.trim() : null }))
);

export const labBakuMutuUpdateSchema = pipe(
	partial(
		extend(labBakuMutuBaseSchema, { status: optional(coerce.number().check(statusSchema)) })
	).check(
		refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong'),
		superRefine((data, ctx) => {
			if (!ensureNoStatusWithOtherFields(data, ctx)) return;
			if (
				data.status === undefined &&
				(data.jenisRumus !== undefined || data.bakuMutu !== undefined)
			) {
				validateBakuMutuRumus(data, ctx);
			}
		})
	),
	transform((data) => ({
		...data,
		...(data.bakuMutu !== undefined ? { bakuMutu: data.bakuMutu ? data.bakuMutu.trim() : null } : {})
	}))
);

const labParameterFields = {
	namaParameter: string().check(trim(), minLength(1), maxLength(127)),
	kelompok: string().check(trim(), minLength(1), maxLength(63)),
	satuan: string().check(trim(), minLength(1), maxLength(31)),
	urutan: optional(coerce.number().check(int32()))
};

export const labParameterCreateSchema = strictObject({
	...labParameterFields,
	metode: optional(labMetodeCreateSchema),
	bakuMutu: optional(labBakuMutuCreateSchema)
});

export const labParameterUpdateSchema = partial(
	strictObject({ ...labParameterFields, status: optional(coerce.number().check(statusSchema)) })
).check(
	refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong'),
	superRefine((data, ctx) => {
		ensureNoStatusWithOtherFields(data, ctx);
	})
);

export const labParameterQuerySchema = extend(OffsetSchema, {
	status: optional(coerce.number().check(statusSchema)),
	kelompok: optional(string().check(trim(), maxLength(63)))
});
