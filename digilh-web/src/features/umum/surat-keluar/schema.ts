import {
	array,
	enum as enum_,
	type input,
	iso,
	maxLength,
	minLength,
	nullable,
	object,
	type output,
	partial,
	refine,
	string,
	superRefine,
	trim,
	uuidv7
} from 'zod/mini';

import { KATEGORI_SURAT_KELUAR } from '@/shared/constants/surat';
import { messages } from '@/shared/utils/validation/messages';

export const SuratKeluarParamSchema = object({ id: string() });

const SuratKeluarFields = {
	skpdId: uuidv7(messages.uuid),
	penomoranId: uuidv7(messages.uuid),
	klasifikasiId: uuidv7(messages.uuid),
	kategori: enum_(KATEGORI_SURAT_KELUAR),
	namaSkpd: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(255, messages.maxLength(255))
	),
	tanggal: string(messages.string).check(
		iso.date(messages.isoDate),
		maxLength(31, messages.maxLength(31))
	),
	noTemplate: nullable(
		string(messages.string).check(trim(), maxLength(127, messages.maxLength(127)))
	),
	tujuan: array(
		string(messages.string).check(
			trim(),
			minLength(1, messages.require),
			maxLength(511, messages.maxLength(511))
		)
	),
	tembusan: array(
		string(messages.string).check(
			trim(),
			minLength(1, messages.require),
			maxLength(511, messages.maxLength(511))
		)
	),
	perihal: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(511, messages.maxLength(511))
	),
	isiRingkas: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(511, messages.maxLength(511))
	),
	sifat: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(63, messages.maxLength(63))
	),
	keterangan: nullable(
		string(messages.string).check(
			trim(),
			minLength(1, messages.require),
			maxLength(255, messages.maxLength(255))
		)
	)
};

const validateSkIsiRingkas = (isiRingkas: string) => {
	const normalized = isiRingkas.trim();
	const lower = normalized.toLowerCase();
	const tentangIdx = lower.indexOf(' tentang ');
	return (
		lower.startsWith('surat keputusan ') &&
		tentangIdx > 'surat keputusan '.length &&
		normalized.slice(tentangIdx + ' tentang '.length).trim().length > 0
	);
};

export const SuratKeluarCreateSchema = object(SuratKeluarFields).check(
	superRefine((data, ctx) => {
		if (data.kategori === 'SURAT-KEPUTUSAN' && !validateSkIsiRingkas(data.isiRingkas)) {
			ctx.addIssue({
				code: 'custom',
				path: ['isiRingkas'],
				message:
					'Isi ringkas Surat Keputusan harus diawali "Surat Keputusan [Jabatan yang mengeluarkan] tentang [Judul Keputusan]"'
			});
		}
	})
);

export const SuratKeluarUpdateSchema = partial(object(SuratKeluarFields)).check(
	refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong'),
	superRefine((data, ctx) => {
		if (
			data.kategori === 'SURAT-KEPUTUSAN' &&
			typeof data.isiRingkas === 'string' &&
			!validateSkIsiRingkas(data.isiRingkas)
		) {
			ctx.addIssue({
				code: 'custom',
				path: ['isiRingkas'],
				message:
					'Isi ringkas Surat Keputusan harus diawali "Surat Keputusan [Jabatan yang mengeluarkan] tentang [Judul Keputusan]"'
			});
		}
	})
);

export type InputCreateSchema = input<typeof SuratKeluarCreateSchema>;
export type OutputCreateSchema = output<typeof SuratKeluarCreateSchema>;
export type InputUpdateSchema = input<typeof SuratKeluarUpdateSchema>;
export type OutputUpdateSchema = output<typeof SuratKeluarUpdateSchema>;
