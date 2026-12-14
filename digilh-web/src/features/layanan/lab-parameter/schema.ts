import {
	type input,
	maxLength,
	minimum,
	minLength,
	nullable,
	nullish,
	number,
	object,
	optional,
	type output,
	partial,
	pipe,
	refine,
	string,
	superRefine,
	transform,
	trim,
	enum as zEnum
} from 'zod/mini';

import { parseNumberFormat, parseRange } from '@/shared/utils/number';
import { zStatusEnum } from '@/shared/utils/validation/enum';
import { messages } from '@/shared/utils/validation/messages';
import { JENIS_RUMUS_VALUES, STATUS_LAB_PARAMETER } from './constants';

const LabParameterFields = {
	namaParameter: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(127, messages.maxLength(127))
	),
	kelompok: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(63, messages.maxLength(63))
	),
	satuan: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(31, messages.maxLength(31))
	),
	urutan: optional(number(messages.number).check(minimum(0, 'Urutan minimal 0')))
};

export const LabParameterUpdateSchema = partial(
	object({ ...LabParameterFields, status: optional(zStatusEnum(STATUS_LAB_PARAMETER)) })
).check(refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong'));

const LabMetodeFields = {
	namaMetode: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(127, messages.maxLength(127))
	),
	biaya: string(messages.string).check(trim(), minLength(1, messages.require)),
	dasarHukumBiaya: optional(
		nullable(string(messages.string).check(trim(), maxLength(255, messages.maxLength(255))))
	),
	instruksiKerjaDokumenId: optional(
		nullable(
			pipe(
				string(messages.string),
				transform((val) => (val?.trim() ? val.trim() : null))
			)
		)
	),
	keterangan: optional(nullable(string(messages.string).check(trim())))
};

export const LabMetodeCreateSchema = object(LabMetodeFields);

export const LabMetodeUpdateSchema = partial(
	object({ ...LabMetodeFields, status: optional(zStatusEnum(STATUS_LAB_PARAMETER)) })
).check(refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong'));

const LabBakuMutuFields = {
	nomorRegulasi: nullish(
		string(messages.string).check(trim(), maxLength(127, messages.maxLength(127)))
	),
	bakuMutu: nullish(string(messages.string).check(trim(), maxLength(127, messages.maxLength(127)))),
	jenisRumus: zEnum(JENIS_RUMUS_VALUES, 'Jenis rumus evaluasi wajib dipilih'),
	keterangan: nullish(string(messages.string).check(trim()))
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
	if (!hasBakuMutu) {
		ctx.addIssue({
			code: 'custom',
			message:
				rumus === 'none' ? 'Baku mutu wajib diisi saat jenis rumus none' : 'Baku mutu wajib diisi',
			path: ['bakuMutu']
		});
		return;
	}

	if (rumus === 'linear' || rumus === 'do') {
		if (parseNumberFormat(bakuMutuText) === null) {
			ctx.addIssue({
				code: 'custom',
				message: 'Baku mutu harus berupa angka yang valid untuk rumus linear atau do',
				path: ['bakuMutu']
			});
		}
		return;
	}

	if (rumus === 'range' && bakuMutuText !== '-') {
		const range = parseRange(bakuMutuText);
		if (!range) {
			ctx.addIssue({
				code: 'custom',
				message: 'Baku mutu harus berupa angka dengan format X - Y atau "-" untuk rumus range',
				path: ['bakuMutu']
			});
		}
	}
};

export const LabBakuMutuCreateSchema = object(LabBakuMutuFields).check(
	superRefine((data, ctx) => {
		validateBakuMutuRumus(data, ctx);
	})
);

export const LabBakuMutuUpdateSchema = partial(
	object({ ...LabBakuMutuFields, status: optional(zStatusEnum(STATUS_LAB_PARAMETER)) })
).check(
	refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong'),
	superRefine((data, ctx) => {
		if (data.status === undefined && (data.jenisRumus !== undefined || data.bakuMutu !== undefined)) {
			validateBakuMutuRumus(data, ctx);
		}
	})
);

export const LabParameterCreateSchema = object({
	...LabParameterFields,
	metode: optional(LabMetodeCreateSchema),
	bakuMutu: optional(LabBakuMutuCreateSchema)
});

export type InputCreateSchema = input<typeof LabParameterCreateSchema>;
export type OutputCreateSchema = output<typeof LabParameterCreateSchema>;
export type InputUpdateSchema = input<typeof LabParameterUpdateSchema>;
export type OutputUpdateSchema = output<typeof LabParameterUpdateSchema>;

export type InputMetodeCreateSchema = input<typeof LabMetodeCreateSchema>;
export type OutputMetodeCreateSchema = output<typeof LabMetodeCreateSchema>;
export type InputMetodeUpdateSchema = input<typeof LabMetodeUpdateSchema>;
export type OutputMetodeUpdateSchema = output<typeof LabMetodeUpdateSchema>;

export type InputBakuMutuCreateSchema = input<typeof LabBakuMutuCreateSchema>;
export type OutputBakuMutuCreateSchema = output<typeof LabBakuMutuCreateSchema>;
export type InputBakuMutuUpdateSchema = input<typeof LabBakuMutuUpdateSchema>;
export type OutputBakuMutuUpdateSchema = output<typeof LabBakuMutuUpdateSchema>;
