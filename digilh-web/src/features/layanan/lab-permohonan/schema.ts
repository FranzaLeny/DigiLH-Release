import {
	array,
	extend,
	type input,
	iso,
	maxLength,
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
	uuidv7
} from 'zod/mini';

import { STATUS_VALUES } from '@/shared/constants/status';
import { zStatusEnum } from '@/shared/utils/validation/enum';
import { messages } from '@/shared/utils/validation/messages';

export const LabPermohonanParamSchema = strictObject({ labPermohonanId: uuidv7(messages.uuid) });

export const LabPermohonanParameterItemSchema = strictObject({
	parameterId: uuidv7(messages.uuid),
	metodeId: uuidv7(messages.uuid),
	namaParameter: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(127)
	),
	satuan: string(messages.string).check(trim(), minLength(1, messages.require), maxLength(31)),
	metode: string(messages.string).check(trim(), minLength(1, messages.require), maxLength(127)),
	biaya: string(messages.string).check(trim(), minLength(1, messages.require)),
	dasarHukumBiaya: nullish(string(messages.string).check(trim(), maxLength(255)))
});

export const LabPermohonanCreateSchema = strictObject({
	jenis: string(messages.string).check(trim(), minLength(1, messages.require), maxLength(31)),
	tanggal: iso.date(messages.isoDate),
	namaPemohon: string(messages.string).check(trim(), minLength(1, messages.require), maxLength(127)),
	kontakPemohon: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(63)
	),
	alamatPemohon: nullish(string(messages.string).check(trim(), maxLength(255))),
	titikPantauId: nullish(uuidv7(messages.uuid)),
	namaLokasi: string(messages.string).check(trim(), minLength(1, messages.require), maxLength(127)),
	alamatLokasi: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(255)
	),
	latitude: nullish(string(messages.string).check(trim())),
	longitude: nullish(string(messages.string).check(trim())),
	catatan: nullish(string(messages.string).check(trim())),
	parameter: array(LabPermohonanParameterItemSchema).check(
		minLength(1, 'Pilih minimal 1 parameter pengujian')
	)
});

export const LabPermohonanUpdateSchema = partial(
	extend(LabPermohonanCreateSchema, { status: optional(zStatusEnum(STATUS_VALUES)) })
).check(
	refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong'),
	superRefine((data, ctx) => {
		const hasStatus = data.status !== undefined;
		const hasContent = Object.keys(data).some((k) => k !== 'status');

		if (hasStatus && hasContent && data.status !== undefined) {
			ctx.addIssue({
				code: 'custom',
				message: 'Pembaruan status sistem tidak boleh digabung dengan perubahan konten transaksi'
			});
		}
	})
);

export type InputParameterItemSchema = input<typeof LabPermohonanParameterItemSchema>;
export type OutputParameterItemSchema = output<typeof LabPermohonanParameterItemSchema>;

export type InputCreateSchema = input<typeof LabPermohonanCreateSchema>;
export type OutputCreateSchema = output<typeof LabPermohonanCreateSchema>;

export type InputUpdateSchema = input<typeof LabPermohonanUpdateSchema>;
export type OutputUpdateSchema = output<typeof LabPermohonanUpdateSchema>;

// Aliases for compatibility
export type InputLabPermohonanSchema = InputCreateSchema;
export type OutputLabPermohonanSchema = OutputCreateSchema;
export type InputDetailItemSchema = InputParameterItemSchema;
export type OutputDetailItemSchema = OutputParameterItemSchema;
