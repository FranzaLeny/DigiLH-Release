import {
	enum as _enum,
	extend,
	type input,
	int32,
	iso,
	maxLength,
	minLength,
	nonnegative,
	nullable,
	object,
	type output,
	partial,
	refine,
	string,
	trim,
	uuidv7
} from 'zod/mini';

import { messages } from '@/shared/utils/validation/messages';
import { asnNipSchema } from '@/shared/utils/validation/nip';

export const PegawaiParamSchema = object({ id: string() });

const PegawaiFields = {
	instansi: string(messages.string).check(trim(), minLength(1, messages.require)),
	nama: string(messages.string).check(trim(), minLength(1, messages.require)),
	namaSkpd: string(messages.string).check(trim(), minLength(1, messages.require)),
	namaTanpaGelar: string(messages.string).check(trim(), minLength(1, messages.require)),
	jabatan: nullable(
		string(messages.string).check(
			trim(),
			minLength(1, messages.require),
			maxLength(127, messages.maxLength(127))
		)
	),
	jenisPegawai: _enum(['PNS', 'PPPK', 'NON_ASN'], 'Jenis pegawai tidak valid'),
	jenisKelamin: _enum(['L', 'P'], 'Jenis kelamin tidak valid'),
	skpdId: uuidv7(messages.uuid),
	tanggalLahir: nullable(iso.date(messages.isoDate)),
	kodePangkatGolongan: nullable(
		string(messages.string).check(trim(), minLength(1, messages.require))
	),
	nik: nullable(string(messages.string).check(trim(), minLength(1, messages.require))),
	nip: nullable(asnNipSchema),
	gelarBelakang: nullable(string(messages.string).check(trim(), minLength(1, messages.require))),
	gelarDepan: nullable(string(messages.string).check(trim(), minLength(1, messages.require))),
	tempatLahir: nullable(string(messages.string).check(trim(), minLength(1, messages.require))),
	alamat: nullable(string(messages.string).check(trim(), minLength(1, messages.require))),
	eselon: nullable(int32(messages.int32)),
	tanggalAsn: nullable(iso.date(messages.isoDate)),
	isAsn: int32(messages.int32),
	isTtd: int32(messages.int32).check(nonnegative(messages.nonnegative))
};

export const PegawaiCreateSchema = object(PegawaiFields);

export const PegawaiUpdateSchema = partial(
	extend(object(PegawaiFields), { username: nullable(string(messages.string)) })
).check(refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong'));

export type InputCreateSchema = input<typeof PegawaiCreateSchema>;
export type OutputCreateSchema = output<typeof PegawaiCreateSchema>;
export type InputUpdateSchema = input<typeof PegawaiUpdateSchema>;
export type OutputUpdateSchema = output<typeof PegawaiUpdateSchema>;
