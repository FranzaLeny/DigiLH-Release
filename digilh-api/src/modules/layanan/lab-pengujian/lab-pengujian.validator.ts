import {
	enum as _enum,
	array,
	coerce,
	extend,
	iso,
	maxLength,
	minLength,
	nullish,
	number,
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

import {
	asnNipSchema,
	latitudeSchema,
	longitudeSchema,
	OffsetSchema,
	statusSchema,
	suhuUdaraSchema
} from '@core/validators/zod';
import { parseNumberFormat, parseRange } from '@/core/utils/number';

export const labPengujianParamSchema = strictObject({ id: uuidv7() });

export const labPengujianDetailItemBaseSchema = strictObject({
	parameterId: uuidv7(),
	metodeId: uuidv7(),
	petugasPengujiId: uuidv7(),
	petugasPengujiNama: string().check(trim(), minLength(1), maxLength(127)),
	petugasPengujiNip: asnNipSchema,
	petugasPengujiJabatan: string().check(trim(), minLength(1), maxLength(127)),
	petugasPengujiPangkat: string().check(trim(), minLength(1), maxLength(127)),
	bakuMutuId: nullish(uuidv7()),
	namaParameter: string().check(trim(), minLength(1), maxLength(127)),
	kelompokParameter: string().check(
		trim(),
		minLength(1, 'Kelompok parameter wajib diisi'),
		maxLength(63)
	),
	satuan: string().check(trim(), minLength(1), maxLength(31)),
	metode: string().check(trim(), minLength(1), maxLength(127)),
	hasil: nullish(string().check(trim())),
	bakuMutu: nullish(string().check(trim())),
	jenisRumus: nullish(_enum(['do', 'linear', 'range', 'none'])),
	keterangan: nullish(string().check(trim()))
});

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

export const resolveDetailItemTransform = <
	T extends {
		jenisRumus?: 'do' | 'linear' | 'range' | 'none' | null;
		bakuMutu?: string | null;
		hasil?: string | null;
	}
>(
	data: T
) => ({
	...data,
	jenisRumus: data.jenisRumus,
	bakuMutu: data.bakuMutu ? data.bakuMutu.trim() : null,
	hasil: data.hasil ? data.hasil.trim() : null
});

export const labPengujianDetailItemSchema = pipe(
	labPengujianDetailItemBaseSchema.check(
		superRefine((data, ctx) => {
			validatePengujianDetailItem(data, ctx);
		})
	),
	transform(resolveDetailItemTransform)
);

export const labPengujianCreateSchema = strictObject({
	penomoranId: uuidv7(),
	klasifikasiId: nullish(uuidv7()),
	nomorTemplate: nullish(string().check(trim(), maxLength(127))),
	permohonanId: nullish(uuidv7()),
	titikPantauId: optional(uuidv7()),
	kopSuratId: uuidv7(),
	namaLokasi: string().check(trim(), minLength(1), maxLength(127)),
	alamatLokasi: nullish(string().check(trim(), maxLength(255))),
	latitude: latitudeSchema,
	longitude: longitudeSchema,
	tanggalSampling: coerce.date(),
	tanggal: iso.date(),
	jenisContoh: string().check(trim(), minLength(1, 'Jenis contoh wajib diisi'), maxLength(63)),
	kondisiContoh: string().check(trim(), minLength(1, 'Kondisi contoh wajib diisi'), maxLength(127)),
	metodeSampling: string().check(
		trim(),
		minLength(1, 'Metode sampling wajib diisi'),
		maxLength(127)
	),
	persyaratanKesesuaian: nullish(string().check(trim(), maxLength(127))),
	metodePengujian: nullish(string().check(trim(), maxLength(255))),
	tempatTtd: string().check(trim(), minLength(1, 'Tempat tanda tangan wajib diisi'), maxLength(63)),
	suhuUdara: suhuUdaraSchema,
	kondisiCuaca: nullish(string().check(trim(), maxLength(63))),
	penandatangan1Id: uuidv7(),
	penandatangan2Id: uuidv7(),
	penandatangan1Nama: string().check(trim(), minLength(1), maxLength(127)),
	penandatangan1Nip: asnNipSchema,
	penandatangan1Jabatan: string().check(trim(), minLength(1), maxLength(127)),
	penandatangan1Pangkat: string().check(trim(), minLength(1), maxLength(127)),
	penandatangan2Nama: string().check(trim(), minLength(1), maxLength(127)),
	penandatangan2Nip: asnNipSchema,
	penandatangan2Jabatan: string().check(trim(), minLength(1), maxLength(127)),
	penandatangan2Pangkat: string().check(trim(), minLength(1), maxLength(127)),
	catatanLapangan: nullish(string().check(trim())),
	kesimpulan: string().check(trim(), minLength(1)),
	detail: array(labPengujianDetailItemSchema).check(
		minLength(1),
		refine(
			(items) => {
				// Ambil semua nilai id
				const ids = items.map((item) => item.parameterId);
				// Masukkan ke dalam Set untuk membuang duplikat
				const uniqueIds = new Set(ids);
				// Jika panjangnya sama, berarti tidak ada id yang duplikat
				return uniqueIds.size === ids.length;
			},
			{
				error: 'ID dalam array tidak boleh ada yang sama (duplikat)',
				// Opsional: Anda bisa menentukan path error agar spesifik mengarah ke field items
				path: ['detail']
			}
		)
	)
});

export const labPengujianUpdateSchema = partial(
	extend(labPengujianCreateSchema, { status: optional(number().check(statusSchema)) })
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

export const labPengujianQuerySchema = extend(OffsetSchema, {
	status: optional(coerce.number().check(statusSchema)),
	tahun: optional(coerce.number()),
	penomoranId: optional(uuidv7())
});
