import {
	enum as _enum,
	array,
	coerce,
	type input,
	maxLength,
	minLength,
	nullish,
	object,
	optional,
	type output,
	partial,
	refine,
	string,
	superRefine,
	trim,
	uuidv7
} from 'zod/mini';

import { parseNumberFormat, parseRange } from '@/shared/utils/number';
import { messages } from '@/shared/utils/validation/messages';
import { asnNipSchema } from '@/shared/utils/validation/nip';

export const LabPengujianParamSchema = object({ labPengujianId: uuidv7(messages.uuid) });

export const validatePengujianDetailItem = (
	data: {
		jenisRumus?: 'do' | 'linear' | 'range' | 'none' | null;
		bakuMutu?: string | null;
		hasil?: string | null;
	},
	ctx: { addIssue: (issue: { code: 'custom'; message: string; path?: string[] }) => void }
) => {
	const rumus = data.jenisRumus;

	if (!rumus) {
		ctx.addIssue({
			code: 'custom',
			message: 'Jenis rumus (rumus) wajib diisi',
			path: ['jenisRumus']
		});
		return;
	}

	const bakuMutuStr = data.bakuMutu?.trim();
	const hasil = data.hasil?.trim();

	if (!bakuMutuStr) {
		ctx.addIssue({
			code: 'custom',
			message:
				rumus === 'none' ? 'Baku mutu wajib diisi saat jenis rumus none' : 'Baku mutu wajib diisi',
			path: ['bakuMutu']
		});
	}

	if (!hasil) {
		ctx.addIssue({
			code: 'custom',
			message:
				rumus === 'none' ? 'Hasil pengujian wajib diisi saat jenis rumus none' : 'Hasil wajib diisi',
			path: ['hasil']
		});
	}

	if (rumus === 'none' || !bakuMutuStr) {
		return;
	}

	if (rumus === 'linear' || rumus === 'do') {
		if (parseNumberFormat(bakuMutuStr) === null) {
			ctx.addIssue({
				code: 'custom',
				message: 'Baku mutu harus berupa angka yang valid untuk rumus linear atau do',
				path: ['bakuMutu']
			});
		}
	} else if (rumus === 'range' && bakuMutuStr !== '-') {
		const range = parseRange(bakuMutuStr);
		if (!range) {
			ctx.addIssue({
				code: 'custom',
				message: 'Baku mutu harus berupa angka dengan format X - Y atau "-" untuk rumus range',
				path: ['bakuMutu']
			});
		}
	}
};

export const LabPengujianDetailItemSchema = object({
	parameterId: string(messages.string).check(trim(), uuidv7(messages.uuid)),
	metodeId: string(messages.string).check(trim(), uuidv7(messages.uuid)),
	petugasPengujiId: string(messages.string).check(trim(), uuidv7(messages.uuid)),
	petugasPengujiNama: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(127, messages.maxLength(127))
	),
	petugasPengujiNip: asnNipSchema,
	petugasPengujiJabatan: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(127, messages.maxLength(127))
	),
	petugasPengujiPangkat: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(127, messages.maxLength(127))
	),
	bakuMutuId: nullish(string(messages.string).check(trim(), uuidv7(messages.uuid))),
	namaParameter: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(127, messages.maxLength(127))
	),
	kelompokParameter: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(63, messages.maxLength(63))
	),
	satuan: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(31, messages.maxLength(31))
	),
	metode: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(127, messages.maxLength(127))
	),
	hasil: nullish(string(messages.string).check(trim())),
	bakuMutu: nullish(string(messages.string).check(trim())),
	jenisRumus: nullish(_enum(['do', 'linear', 'range', 'none'])),
	keterangan: nullish(string(messages.string).check(trim()))
}).check(
	superRefine((data, ctx) => {
		validatePengujianDetailItem(data, ctx);
	})
);

export const LabPengujianCreateFields = {
	penomoranId: string(messages.string).check(trim(), uuidv7(messages.uuid)),
	klasifikasiId: nullish(string(messages.string).check(trim(), uuidv7(messages.uuid))),
	nomorTemplate: nullish(
		string(messages.string).check(trim(), maxLength(127, messages.maxLength(127)))
	),
	permohonanId: nullish(string(messages.string).check(trim(), uuidv7(messages.uuid))),
	titikPantauId: optional(string(messages.string).check(trim(), uuidv7(messages.uuid))),
	kopSuratId: string(messages.string).check(trim(), uuidv7(messages.uuid)),
	namaLokasi: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(127, messages.maxLength(127))
	),
	alamatLokasi: nullish(
		string(messages.string).check(trim(), maxLength(255, messages.maxLength(255)))
	),
	latitude: nullish(string(messages.string).check(trim())),
	longitude: nullish(string(messages.string).check(trim())),
	tanggal: string(messages.string).check(trim(), minLength(1, messages.require)),
	tanggalSampling: string(messages.string).check(trim(), minLength(1, messages.require)),
	jenisContoh: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(63, messages.maxLength(63))
	),
	kondisiContoh: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(127, messages.maxLength(127))
	),
	metodeSampling: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(127, messages.maxLength(127))
	),
	persyaratanKesesuaian: nullish(
		string(messages.string).check(trim(), maxLength(127, messages.maxLength(127)))
	),
	metodePengujian: nullish(
		string(messages.string).check(trim(), maxLength(255, messages.maxLength(255)))
	),
	tempatTtd: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(63, messages.maxLength(63))
	),
	suhuUdara: nullish(string(messages.string).check(trim())),
	kondisiCuaca: nullish(
		string(messages.string).check(trim(), maxLength(63, messages.maxLength(63)))
	),
	penandatangan1Id: string(messages.string).check(trim(), uuidv7(messages.uuid)),
	penandatangan2Id: string(messages.string).check(trim(), uuidv7(messages.uuid)),
	penandatangan1Nama: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(127, messages.maxLength(127))
	),
	penandatangan1Nip: asnNipSchema,
	penandatangan1Jabatan: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(127, messages.maxLength(127))
	),
	penandatangan1Pangkat: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(127, messages.maxLength(127))
	),
	penandatangan2Nama: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(127, messages.maxLength(127))
	),
	penandatangan2Nip: asnNipSchema,
	penandatangan2Jabatan: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(127, messages.maxLength(127))
	),
	penandatangan2Pangkat: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(127, messages.maxLength(127))
	),
	catatanLapangan: nullish(string(messages.string).check(trim())),
	kesimpulan: string(messages.string).check(trim(), minLength(1, messages.require)),
	detail: array(LabPengujianDetailItemSchema).check(
		minLength(1, { error: 'Minimal harus ada 1 parameter uji laboratorium', abort: true }),
		superRefine((items, ctx) => {
			const seen = new Map<string, number>();

			for (const [index, { parameterId }] of items.entries()) {
				if (seen.has(parameterId)) {
					const oldIdx = seen.get(parameterId);
					typeof oldIdx !== 'undefined' &&
						ctx.addIssue({
							code: 'custom',
							message: 'ID dalam array tidak boleh ada yang sama (duplikat)',
							path: [oldIdx]
						});
					ctx.addIssue({
						code: 'custom',
						message: 'ID dalam array tidak boleh ada yang sama (duplikat)',
						path: [index]
					});
				}
				seen.set(parameterId, index);
			}
		})
	)
};

export const LabPengujianCreateSchema = object(LabPengujianCreateFields);

export const LabPengujianUpdateSchema = partial(
	object({ ...LabPengujianCreateFields, status: optional(coerce.number()) })
).check(refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong'));

export type InputDetailItemSchema = input<typeof LabPengujianDetailItemSchema>;
export type OutputDetailItemSchema = output<typeof LabPengujianDetailItemSchema>;

export type InputCreateSchema = input<typeof LabPengujianCreateSchema>;
export type OutputCreateSchema = output<typeof LabPengujianCreateSchema>;

export type InputUpdateSchema = input<typeof LabPengujianUpdateSchema>;
export type OutputUpdateSchema = output<typeof LabPengujianUpdateSchema>;

export const ParameterUjiModalSchema = LabPengujianDetailItemSchema;

export type InputParameterUjiModalSchema = input<typeof ParameterUjiModalSchema>;
export type OutputParameterUjiModalSchema = output<typeof ParameterUjiModalSchema>;
