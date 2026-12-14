import {
	array,
	boolean,
	enum as enum_,
	type input,
	iso,
	minLength,
	nonnegative,
	nullable,
	number,
	object,
	type output,
	string,
	superRefine,
	trim,
	uuidv7
} from 'zod/mini';

import { STATUS } from '@/shared/constants/status';
import { messages } from '@/shared/utils/validation/messages';

const isoTimeSchema = iso.time({ ...messages.isoTime });
const isoDateSchema = iso.date({ ...messages.isoDate });

export const PresensiVerificationSchema = object({
	status: number(),
	alasanPenolakan: nullable(string(messages.string).check(trim(), minLength(1, messages.require)))
}).check(
	superRefine((data, ctx) => {
		if (
			data.status === STATUS.REJECTED &&
			(!data.alasanPenolakan || data.alasanPenolakan.trim() === '')
		) {
			ctx.addIssue({
				code: 'custom',
				message: 'Alasan penolakan wajib diisi jika status ditolak',
				path: ['alasanPenolakan']
			});
		}
	})
);

export const JadwalHarianSchema = object({
	hari: number(),
	jamMasuk: isoTimeSchema,
	jamPulang: isoTimeSchema,
	jamIstirahatMulai: isoTimeSchema,
	jamIstirahatSelesai: iso.time(),
	isLibur: boolean()
}).check(
	superRefine((data, ctx) => {
		if (!data.isLibur) {
			if (!data.jamMasuk || data.jamMasuk.trim() === '') {
				ctx.addIssue({ code: 'custom', error: messages.require, path: ['jamMasuk'] });
			}
			if (!data.jamPulang || data.jamPulang.trim() === '') {
				ctx.addIssue({ code: 'custom', error: messages.require, path: ['jamPulang'] });
			}
			if (!data.jamIstirahatMulai || data.jamIstirahatMulai.trim() === '') {
				ctx.addIssue({ code: 'custom', error: messages.require, path: ['jamIstirahatMulai'] });
			}
			if (!data.jamIstirahatSelesai || data.jamIstirahatSelesai.trim() === '') {
				ctx.addIssue({ code: 'custom', error: messages.require, path: ['jamIstirahatSelesai'] });
			}
		}
	})
);

export const PresensiPengaturanUpsertSchema = object({
	skpdId: nullable(string(messages.string).check(trim(), minLength(1, messages.require))),
	tanggalMulai: isoDateSchema,
	latitude: string(messages.string).check(trim(), minLength(1, messages.require)),
	longitude: string(messages.string).check(trim(), minLength(1, messages.require)),
	radius: number(messages.number).check(nonnegative(messages.nonnegative)),
	jamIstirahatMulai: isoTimeSchema,
	jamIstirahatSelesai: isoTimeSchema,
	jamMasuk: isoTimeSchema,
	jamPulang: isoTimeSchema,
	jadwalHarian: array(JadwalHarianSchema).check(
		superRefine((val, ctx) => {
			if (val.length !== 7) {
				ctx.addIssue({ code: 'custom', message: 'Jadwal harian harus berjumlah 7 hari' });
			}
		})
	)
});

export const PresensiDeactivateSchema = object({ tanggalBerakhir: isoDateSchema });

export const PresensiHariLiburUpsertSchema = object({
	tanggal: array(isoDateSchema).check(minLength(1, 'Pilih minimal satu tanggal')),
	nama: string(messages.string).check(trim(), minLength(1, messages.require)),
	tipe: enum_(['libur_nasional', 'cuti_bersama']),
	keterangan: nullable(string(messages.string).check(trim(), minLength(1, messages.require))),
	dokumenUrl: nullable(string(messages.string).check(trim(), minLength(1, messages.require)))
});

export const PresensiAbsenUpsertSchema = object({
	pegawaiId: uuidv7(messages.uuid),
	tanggal: array(isoDateSchema).check(minLength(1, 'Pilih minimal satu tanggal')),
	tipe: enum_(['cuti', 'sakit', 'tugas']),
	keterangan: nullable(string(messages.string).check(trim(), minLength(1, messages.require))),
	dokumenUrl: nullable(string(messages.string).check(trim(), minLength(1, messages.require)))
});

export type InputVerificationSchema = input<typeof PresensiVerificationSchema>;
export type OutputVerificationSchema = output<typeof PresensiVerificationSchema>;

export type InputPengaturanUpsertSchema = input<typeof PresensiPengaturanUpsertSchema>;
export type OutputPengaturanUpsertSchema = output<typeof PresensiPengaturanUpsertSchema>;

export type InputDeactivateSchema = input<typeof PresensiDeactivateSchema>;
export type OutputDeactivateSchema = output<typeof PresensiDeactivateSchema>;

export type InputHariLiburUpsertSchema = input<typeof PresensiHariLiburUpsertSchema>;
export type OutputHariLiburUpsertSchema = output<typeof PresensiHariLiburUpsertSchema>;

export type InputAbsenUpsertSchema = input<typeof PresensiAbsenUpsertSchema>;
export type OutputAbsenUpsertSchema = output<typeof PresensiAbsenUpsertSchema>;
