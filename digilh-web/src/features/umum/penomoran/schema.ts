import {
	boolean,
	enum as enum_,
	type input,
	int32,
	iso,
	maxLength,
	minLength,
	nonnegative,
	nullable,
	object,
	optional,
	type output,
	partial,
	refine,
	string,
	trim,
	uuidv7
} from 'zod/mini';

import { WC_KODE, WC_SKPD } from '@/shared/constants/surat';
import { zStatusEnum, zTahunEnum } from '@/shared/utils/validation/enum';
import { messages } from '@/shared/utils/validation/messages';
import { KATEGORI_PENOMORAN_VALUES } from './constants';

const PenomoranFields = {
	jenisNaskahId: uuidv7(messages.uuid),
	tahun: zTahunEnum(),
	skpdId: uuidv7(messages.uuid),
	nama: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(255, messages.maxLength(255))
	),
	kategori: enum_(KATEGORI_PENOMORAN_VALUES),
	kode: nullable(string(messages.string).check(trim(), maxLength(63, messages.maxLength(63)))),
	kodeSkpd: nullable(string(messages.string).check(trim(), maxLength(63, messages.maxLength(63)))),
	template: nullable(
		string(messages.string).check(
			trim(),
			minLength(1, messages.require),
			maxLength(127, messages.maxLength(127))
		)
	),
	nomorUrut: int32(messages.int32).check(nonnegative(messages.nonnegative)),
	deskripsi: nullable(
		string(messages.string).check(
			trim(),
			minLength(1, messages.require),
			maxLength(255, messages.maxLength(255))
		)
	),
	keterangan: nullable(
		string(messages.string).check(
			trim(),
			minLength(1, messages.require),
			maxLength(255, messages.maxLength(255))
		)
	)
};

export const PenomoranCreateSchema = object(PenomoranFields).check(
	refine((data) => !(data.template?.includes(WC_KODE) && !data.kode?.trim()), {
		message: 'Kode pada penomoran wajib diisi apabila template menggunakan {kode}',
		path: ['kode']
	}),
	refine((data) => !(data.template?.includes(WC_SKPD) && !data.kodeSkpd?.trim()), {
		message: 'Kode SKPD pada penomoran wajib diisi apabila template menggunakan {kode_skpd}',
		path: ['kodeSkpd']
	})
);

export const PenomoranUpdateSchema = partial(
	object({ ...PenomoranFields, tanggalTerakhir: nullable(iso.date(messages.isoDate)) })
).check(
	refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong'),
	refine((data) => !(data.template?.includes(WC_KODE) && !data.kode?.trim()), {
		message: 'Kode pada penomoran wajib diisi apabila template menggunakan {kode}',
		path: ['kode']
	}),
	refine((data) => !(data.template?.includes(WC_SKPD) && !data.kodeSkpd?.trim()), {
		message: 'Kode SKPD pada penomoran wajib diisi apabila template menggunakan {kode_skpd}',
		path: ['kodeSkpd']
	})
);

const JenisNaskahFields = {
	nama: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(127, messages.maxLength(127))
	),
	kode: nullable(string(messages.string).check(trim(), maxLength(31, messages.maxLength(31)))),
	isTerpusat: boolean(messages.boolean),
	deskripsi: nullable(
		string(messages.string).check(
			trim(),
			minLength(1, messages.require),
			maxLength(255, messages.maxLength(255))
		)
	)
};

export const JenisNaskahCreateSchema = object(JenisNaskahFields);

export const JenisNaskahUpdateSchema = partial(
	object({ ...JenisNaskahFields, status: zStatusEnum() })
).check(refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong'));

export const PenomoranCopySchema = object({
	tahunSumber: zTahunEnum(),
	tahunTujuan: zTahunEnum(),
	skpdId: optional(nullable(uuidv7(messages.uuid)))
}).check(
	refine((d) => d.tahunTujuan > d.tahunSumber, 'Tahun tujuan harus lebih besar dari tahun sumber')
);

export type InputCreateSchema = input<typeof PenomoranCreateSchema>;
export type OutputCreateSchema = output<typeof PenomoranCreateSchema>;
export type InputUpdateSchema = input<typeof PenomoranUpdateSchema>;
export type OutputUpdateSchema = output<typeof PenomoranUpdateSchema>;
export type InputJenisNaskahCreateSchema = input<typeof JenisNaskahCreateSchema>;
export type OutputJenisNaskahCreateSchema = output<typeof JenisNaskahCreateSchema>;
export type InputJenisNaskahUpdateSchema = input<typeof JenisNaskahUpdateSchema>;
export type OutputJenisNaskahUpdateSchema = output<typeof JenisNaskahUpdateSchema>;
export type InputPenomoranCopySchema = input<typeof PenomoranCopySchema>;
export type OutputPenomoranCopySchema = output<typeof PenomoranCopySchema>;
