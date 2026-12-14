import {
	enum as _enum,
	array,
	type input,
	int32,
	iso,
	maxLength,
	minLength,
	nonnegative,
	nullable,
	nullish,
	object,
	type output,
	partial,
	positive,
	refine,
	string,
	superRefine,
	trim,
	uuidv7
} from 'zod/mini';

import { messages } from '@/shared/utils/validation/messages';
import { asnNipSchema } from '@/shared/utils/validation/nip';

const PelaksanaFields = {
	nama: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(63, messages.maxLength(63))
	),
	nip: nullable(asnNipSchema),
	jabatan: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(255, messages.maxLength(255))
	),
	tanggalLahir: nullable(iso.date(messages.isoDate)),
	jenisPegawai: _enum(['PNS', 'PPPK', 'NON_ASN'], 'Jenis pegawai tidak valid'),
	unitKerja: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(255, messages.maxLength(255))
	),
	pangkatGol: nullable(
		string(messages.string).check(
			trim(),
			minLength(1, messages.require),
			maxLength(63, messages.maxLength(63))
		)
	),
	keterangan: nullable(
		string(messages.string).check(
			trim(),
			minLength(1, messages.require),
			maxLength(511, messages.maxLength(511))
		)
	),
	isPengikut: int32(messages.int32).check(nonnegative(messages.nonnegative)),
	pegawaiId: nullable(uuidv7(messages.uuid)),
	nomorUrut: int32(messages.int32).check(positive(messages.positive)),
	eselon: int32(messages.int32).check(positive(messages.positive))
};

export const DUPLICATE_PEGAWAI_MESSAGE =
	'Pegawai yang sama tidak boleh dipilih lebih dari satu kali';

export const PelaksanaSchema = object(PelaksanaFields);

export const createPelaksanaSchema = (excludedPegawaiIds: string[] = []) => {
	const excludedSet = new Set(excludedPegawaiIds);
	return PelaksanaSchema.check(
		refine((data) => !data.pegawaiId || !excludedSet.has(data.pegawaiId), {
			message: DUPLICATE_PEGAWAI_MESSAGE,
			path: ['pegawaiId']
		})
	);
};

const DasarFields = {
	dasar: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(511, messages.maxLength(511))
	)
};
const DasarSchema = object(DasarFields);

const TujuanFields = {
	tujuan: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(511, messages.maxLength(511))
	)
};

const TujuanSchema = object(TujuanFields);

const PerjalananDinasFields = {
	skpdId: uuidv7(messages.uuid),
	isLanjutan: int32(messages.int32).check(nonnegative(messages.nonnegative)),
	withSpd: int32(messages.int32).check(nonnegative(messages.nonnegative)),
	tingkatPd: nullable(
		string(messages.string).check(
			trim(),
			minLength(1, messages.require),
			maxLength(63, messages.maxLength(63))
		)
	),
	maksudPd: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(511, messages.maxLength(511))
	),
	maksudPdLanjutan: nullable(
		string(messages.string).check(
			trim(),
			minLength(1, messages.require),
			maxLength(511, messages.maxLength(511))
		)
	),
	tahun: int32(messages.int32).check(positive(messages.positive)),
	tanggalBerangkat: iso.date(messages.isoDate),
	tanggalPulang: iso.date(messages.isoDate),
	jumlahHari: int32(messages.int32).check(positive(messages.positive)),
	alatAngkut: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(63, messages.maxLength(63))
	),
	tempatBerangkat: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(255, messages.maxLength(255))
	),
	tempatTujuan: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(255, messages.maxLength(255))
	),
	kopSuratId: nullable(uuidv7(messages.uuid)),
	tanggal: iso.date(messages.isoDate),
	namaTtd: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(63, messages.maxLength(63))
	),
	pangkatTtd: nullish(string(messages.string).check(trim(), maxLength(63, messages.maxLength(63)))),
	nipTtd: nullish(asnNipSchema),
	tempatTtd: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(63, messages.maxLength(63))
	),
	pegawaiTtdId: nullable(uuidv7(messages.uuid)),
	penomoranId: uuidv7(messages.uuid),
	klasifikasiId: uuidv7(messages.uuid),
	noTemplate: nullable(
		string(messages.string).check(trim(), maxLength(127, messages.maxLength(127)))
	),
	spdKopSuratId: nullable(uuidv7(messages.uuid)),
	spdTanggal: nullable(iso.date(messages.isoDate)),
	spdNamaTtd: nullable(
		string(messages.string).check(
			trim(),
			minLength(1, messages.require),
			maxLength(63, messages.maxLength(63))
		)
	),
	jabatanTtd: nullish(
		string(messages.string).check(
			trim(),
			minLength(1, messages.require),
			maxLength(255, messages.maxLength(255))
		)
	),
	spdJabatanTtd: nullable(
		string(messages.string).check(
			trim(),
			minLength(1, messages.require),
			maxLength(255, messages.maxLength(255))
		)
	),
	spdPangkatTtd: nullish(
		string(messages.string).check(trim(), maxLength(63, messages.maxLength(63)))
	),
	spdNipTtd: nullish(asnNipSchema),
	spdTempatTtd: nullable(
		string(messages.string).check(
			trim(),
			minLength(1, messages.require),
			maxLength(63, messages.maxLength(63))
		)
	),
	spdPegawaiTtdId: nullable(uuidv7(messages.uuid)),
	kodeRekening: nullable(string(messages.string).check(trim(), minLength(1, messages.require))),
	subBlId: nullable(uuidv7(messages.uuid)),
	akunId: nullable(uuidv7(messages.uuid)),
	spdPenomoranId: nullable(uuidv7(messages.uuid)),
	spdKlasifikasiId: nullable(uuidv7(messages.uuid)),
	spdNoTemplate: nullable(
		string(messages.string).check(trim(), maxLength(127, messages.maxLength(127)))
	),
	dasar: array(DasarSchema).check(minLength(1, { error: 'Minimal 1 dasar' })),
	tujuan: array(TujuanSchema).check(minLength(1, { error: 'Minimal 1 tujuan' })),
	pelaksana: array(PelaksanaSchema).check(
		minLength(1, { error: 'Minimal 1 pelaksana', abort: true }),
		superRefine((items, ctx) => {
			const indicesByPegawaiId = new Map<string, number[]>();

			for (const [index, item] of items.entries()) {
				if (!item.pegawaiId) continue;
				const indices = indicesByPegawaiId.get(item.pegawaiId) ?? [];
				indices.push(index);
				indicesByPegawaiId.set(item.pegawaiId, indices);
			}

			for (const indices of indicesByPegawaiId.values()) {
				if (indices.length < 2) continue;
				for (const index of indices) {
					ctx.addIssue({
						code: 'custom',
						message: DUPLICATE_PEGAWAI_MESSAGE,
						path: [index, 'pegawaiId']
					});
				}
			}
		})
	)
};

export const PerjalananDinasCreateSchema = object({ ...PerjalananDinasFields }).check(
	superRefine((data, ctx) => {
		if (data.withSpd === 1 && !data.spdPenomoranId) {
			ctx.addIssue({
				code: 'custom',
				message: 'Buku Agenda Penomoran SPD wajib dipilih jika menerbitkan SPD',
				path: ['spdPenomoranId']
			});
		}
	})
);

export const PerjalananDinasUpdateSchema = partial(object(PerjalananDinasFields)).check(
	refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong')
);

export type InputCreateSchema = input<typeof PerjalananDinasCreateSchema>;
export type OutputCreateSchema = output<typeof PerjalananDinasCreateSchema>;
export type InputUpdateSchema = input<typeof PerjalananDinasUpdateSchema>;
export type OutputUpdateSchema = output<typeof PerjalananDinasUpdateSchema>;

export type PelaksanaFormInput = input<typeof PelaksanaSchema>;
export type PelaksanaFormOutput = output<typeof PelaksanaSchema>;
