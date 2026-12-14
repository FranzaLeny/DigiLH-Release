import {
	array,
	boolean,
	coerce,
	enum as enum_,
	int32,
	iso,
	length,
	maximum,
	maxLength,
	minimum,
	minLength,
	nullish,
	number,
	optional,
	partial,
	positive,
	refine,
	strictObject,
	string,
	superRefine,
	trim,
	uuid,
	uuidv7
} from 'zod/mini';

import { STATUS } from '@/core/constants/status';
import { OffsetSchemaShape, statusSchema, statusStringSchema } from '@/core/validators/zod';

const isoTimeSchema = iso.time();
const isoDateSchema = iso.date();
export const PresensiParamSchema = strictObject({ id: uuid() });

export const PresensiLogCreateSchema = strictObject({
	id: uuidv7(),
	pegawaiId: uuidv7(),
	pengaturanId: uuidv7(),
	tanggal: isoDateSchema,
	tipe: enum_(['masuk', 'pulang', 'mulai-istirahat', 'selesai-istirahat']),
	waktu: coerce.date(),
	latitude: coerce.string(),
	longitude: coerce.string(),
	fotoUrl: nullish(string().check(trim(), minLength(20), maxLength(511))),
	deviceId: string().check(trim(), maxLength(511))
});

export const PresensiLogsCreateSchema = strictObject({
	logs: array(PresensiLogCreateSchema),
	signature: string(),
	apiKeyId: string()
});

export const PresensiLogVerificationSchema = strictObject({
	status: statusSchema,
	alasanPenolakan: nullish(string().check(trim(), maxLength(511)))
}).check(
	refine(
		(data) => !(data.status === STATUS.REJECTED && !data.alasanPenolakan),
		'Alasan penolakan wajib diisi jika status verifikasi ditolak'
	)
);

export const PresensiLogQuerySchema = partial(
	strictObject({
		skpdId: uuidv7(),
		pegawaiId: uuidv7(),
		tanggal: isoDateSchema,
		tanggalMulai: isoDateSchema,
		tanggalSelesai: isoDateSchema,
		tipe: enum_(['masuk', 'pulang', 'mulai-istirahat', 'selesai-istirahat']),
		status: statusStringSchema,
		page: OffsetSchemaShape.page,
		limit: OffsetSchemaShape.limit
	})
).check(
	refine(
		(data) =>
			data.tanggalMulai && data.tanggalSelesai ? data.tanggalMulai <= data.tanggalSelesai : true,
		'Tanggal mulai tidak boleh lebih besar dari tanggal selesai'
	)
);

export const PresensiPengaturanQuerySchema = partial(
	strictObject({ ...OffsetSchemaShape, skpdId: uuidv7() })
);

export const PresensiPengaturanSkpdQuerySchema = strictObject({ skpdId: uuidv7() });

export const JadwalHarianEntrySchema = strictObject({
	hari: number().check(
		refine((n) => Number.isInteger(n) && n >= 0 && n <= 6, 'Hari harus 0-6 (0=Minggu, 6=Sabtu)')
	),
	jamMasuk: isoTimeSchema,
	jamPulang: isoTimeSchema,
	jamIstirahatMulai: nullish(isoTimeSchema),
	jamIstirahatSelesai: nullish(isoTimeSchema),
	isLibur: optional(number().check(refine((n) => n === 0 || n === 1, 'isLibur harus 0 atau 1')))
});

export const PresensiPengaturanFields = {
	skpdId: uuidv7(),
	latitude: coerce.string(),
	longitude: coerce.string(),
	radius: number(),
	tanggalMulai: isoDateSchema,
	jadwalHarian: array(JadwalHarianEntrySchema).check(
		length(7),
		refine(
			(arr) => new Set(arr.map((e) => e.hari)).size === arr.length,
			'Hari dalam jadwal harian tidak boleh duplikat'
		)
	),
	jamMasuk: isoTimeSchema,
	jamIstirahatMulai: isoTimeSchema,
	jamIstirahatSelesai: isoTimeSchema,
	jamPulang: isoTimeSchema
};

export const PresensiPengaturanCreateSchema = strictObject({ ...PresensiPengaturanFields });

export const PresensiPengaturanUpdateSchema = partial(
	strictObject({
		...PresensiPengaturanFields,
		tanggalBerakhir: isoDateSchema,
		status: statusSchema,
		jadwalHarian: array(JadwalHarianEntrySchema).check(
			length(7),
			refine(
				(arr) => new Set(arr.map((e) => e.hari)).size === arr.length,
				'Hari dalam jadwal harian tidak boleh duplikat'
			)
		)
	})
).check(
	superRefine((data, ctx) => {
		const keys = Object.entries(data)
			.filter(([_, value]) => value !== undefined)
			.map(([key]) => key);

		if (keys.length === 0) {
			ctx.addIssue({ code: 'custom', message: 'Data tidak boleh kosong' });
		}
		const isStatusUpdate = data.status !== undefined && data.status !== STATUS.INACTIVE;
		if (isStatusUpdate && keys.length > 1) {
			ctx.addIssue({
				code: 'custom',
				message: 'Pembaruan status tidak boleh digabung dengan bidang lain'
			});
		}
		const isDeactivate = data.status === STATUS.INACTIVE;
		if (isDeactivate) {
			if (!keys.includes('tanggalBerakhir')) {
				ctx.addIssue({
					code: 'custom',
					message: 'Tanggal berakhir wajib diisi jika menonaktifkan pengaturan presensi'
				});
			}
			if (keys.length > 2) {
				ctx.addIssue({
					code: 'custom',
					message:
						'Proses menonaktifkan pengaturan presensi hanya bisa dilakukan dengan mengubah status dan tanggal berakhir'
				});
			}
		}
	})
);

export const PresensiHariLiburQuerySchema = partial(
	strictObject({
		page: OffsetSchemaShape.page,
		limit: coerce.number().check(int32(), positive(), maximum(1000)),
		search: OffsetSchemaShape.search,
		sort: OffsetSchemaShape.sort,
		tanggalMulai: isoDateSchema,
		tanggalSelesai: isoDateSchema,
		tahun: coerce.number().check(minimum(2000))
	})
);

export const PresensiHariLiburCreateSchema = strictObject({
	tanggal: array(isoDateSchema).check(refine((arr) => arr.length > 0, 'Minimal 1 tanggal')),
	nama: string().check(trim(), maxLength(127)),
	tipe: enum_(['libur_nasional', 'cuti_bersama']),
	keterangan: nullish(string()),
	dokumenUrl: nullish(string().check(trim(), minLength(20), maxLength(511)))
});

export const PresensiHariLiburUpdateSchema = partial(
	strictObject({
		tanggal: array(isoDateSchema).check(refine((arr) => arr.length > 0, 'Minimal 1 tanggal')),
		nama: string().check(trim(), maxLength(127)),
		tipe: enum_(['libur_nasional', 'cuti_bersama']),
		keterangan: nullish(string()),
		dokumenUrl: nullish(string().check(trim(), minLength(20), maxLength(511)))
	})
).check(refine((data) => Object.keys(data).length !== 0, 'Data tidak boleh kosong'));

export const PresensiAbsenQuerySchema = partial(
	strictObject({
		...OffsetSchemaShape,
		skpdId: uuidv7(),
		pegawaiId: uuidv7(),
		tanggal: isoDateSchema,
		tanggalMulai: isoDateSchema,
		tanggalSelesai: isoDateSchema,
		tipe: enum_(['cuti', 'sakit', 'tugas'])
	})
);

export const PresensiAbsenPegawaiQuerySchema = strictObject({
	bulan: optional(coerce.number().check(refine((n) => n >= 1 && n <= 12, 'Bulan tidak valid'))),
	tahun: optional(coerce.number().check(refine((n) => n >= 2000 && n <= 2100, 'Tahun tidak valid')))
});

export const PresensiAbsenCreateSchema = strictObject({
	pegawaiId: uuidv7(),
	tanggal: array(isoDateSchema).check(refine((arr) => arr.length > 0, 'Minimal 1 tanggal')),
	tipe: enum_(['cuti', 'sakit']),
	keterangan: nullish(string()),
	dokumenUrl: nullish(string().check(trim(), minLength(20), maxLength(511))),
	status: optional(statusSchema)
});

export const PresensiAbsenUpdateSchema = partial(
	strictObject({
		pegawaiId: uuidv7(),
		tanggal: array(isoDateSchema).check(refine((arr) => arr.length > 0, 'Minimal 1 tanggal')),
		tipe: enum_(['cuti', 'sakit']),
		keterangan: nullish(string()),
		dokumenUrl: nullish(string().check(trim(), minLength(20), maxLength(511))),
		status: statusSchema
	})
).check(
	refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong'),
	superRefine((data, ctx) => {
		const hasStatus = data.status !== undefined;

		const hasOtherField = Object.entries(data).some(
			([key, value]) => key !== 'status' && value !== undefined
		);

		if (hasStatus && hasOtherField) {
			ctx.addIssue({
				code: 'custom',
				message: 'Pembaruan status tidak boleh digabung dengan bidang lain'
			});
		}
	})
);

export const PresensiPegawaiUpsertSchema = strictObject({
	presensiPegawai: array(
		strictObject({
			pegawaiId: uuidv7(),
			nomorUrut: number().check(refine((n) => n >= 0, 'nomor urut minimal 0 (untuk dihapus)')),
			isNew: boolean()
		})
	)
});

export const PresensiReportHarianQuerySchema = partial(
	strictObject({ pengaturanId: uuidv7(), skpdId: uuidv7(), tanggal: iso.date() })
).check(
	superRefine((data, ctx) => {
		if (!data.skpdId && !data.pengaturanId) {
			ctx.addIssue({ code: 'custom', message: 'skpdId atau pengaturanId wajib diisi' });
		}
	})
);

export const PresensiReportBulananQuerySchema = partial(
	strictObject({
		pengaturanId: uuidv7(),
		pegawaiId: uuidv7(),
		skpdId: uuidv7(),
		bulan: coerce.number().check(refine((n) => n >= 1 && n <= 12, 'Bulan tidak valid')),
		tahun: coerce.number().check(refine((n) => n >= 2000 && n <= 2100, 'Tahun tidak valid'))
	})
).check(
	superRefine((data, ctx) => {
		if (!data.skpdId && !data.pengaturanId) {
			ctx.addIssue({ code: 'custom', message: 'skpdId atau pengaturanId wajib diisi' });
		}
	})
);
