import {
	_default,
	array,
	boolean,
	coerce,
	enum as enum_,
	extend,
	int32,
	iso,
	maxLength,
	minLength,
	nonnegative,
	nullish,
	optional,
	partial,
	pick,
	positive,
	refine,
	strictObject,
	string,
	superRefine,
	trim,
	union,
	uuidv7
} from 'zod/mini';

import { STATUS } from '@core/constants/status';
import { getCurrentYear } from '@core/utils/date';
import { asnNipSchema, OffsetSchema, statusSchema } from '@/core/validators/zod';

const PERJALANAN_DINAS_STATUSES: readonly number[] = [
	STATUS.DRAFT,
	STATUS.REJECTED,
	STATUS.PENDING,
	STATUS.REGISTERED
];

const perjalananDinasStatusSchema = int32().check(
	refine((v) => PERJALANAN_DINAS_STATUSES.includes(v), 'Status perjalanan dinas tidak valid')
);

export const PerjalananDinasParamSchema = strictObject({ id: uuidv7() });

export const PerjalananDinasLaporanBodySchema = strictObject({ regenerate: optional(boolean()) });

const PerjalananDinasQuerySchema = strictObject({
	tahun: _default(coerce.number().check(int32(), positive()), getCurrentYear),
	skpdId: optional(union([uuidv7(), array(uuidv7()).check(minLength(2))])),
	search: optional(string().check(trim(), maxLength(63))),
	status: optional(
		union([
			coerce.number().check(statusSchema),
			array(coerce.number().check(statusSchema)).check(minLength(2))
		])
	),
	sort: optional(
		union([
			string().check(trim(), maxLength(63)),
			array(string().check(trim(), maxLength(63))).check(minLength(2))
		])
	)
});

export const PerjalananDinasPaginationSchema = extend(
	OffsetSchema,
	PerjalananDinasQuerySchema.shape
);

export const PerjalananDinasOverlapSchema = strictObject({
	tanggalBerangkat: optional(iso.date()),
	tanggalPulang: optional(iso.date()),
	pegawaiIds: optional(union([uuidv7(), array(uuidv7()).check(minLength(1))])),
	excludeId: optional(uuidv7()),
	skpdId: optional(uuidv7())
}).check(
	refine(
		(data) => (!!data.tanggalBerangkat && !!data.tanggalPulang) || !!data.pegawaiIds,
		'Harus menyertakan rentang tanggal (berangkat & pulang) atau daftar pegawai'
	)
);

export const PerjalananDinasCountSchema = pick(PerjalananDinasPaginationSchema, {
	search: true,
	status: true,
	skpdId: true,
	tahun: true
});

export const PelaksanaFields = {
	nomorUrut: int32().check(positive()),
	eselon: int32().check(nonnegative()),
	jenisPegawai: enum_(['PNS', 'PPPK', 'NON_ASN']),
	nama: string().check(trim(), minLength(1), maxLength(127)),
	nip: nullish(asnNipSchema),
	pangkatGol: nullish(string().check(trim(), minLength(1), maxLength(63))),
	jabatan: string().check(trim(), minLength(1), maxLength(255)),
	unitKerja: string().check(trim(), minLength(1), maxLength(255)),
	tanggalLahir: nullish(iso.date()),
	keterangan: nullish(string().check(trim(), minLength(1), maxLength(511))),
	isPengikut: int32().check(nonnegative()),
	pegawaiId: nullish(uuidv7())
};

export const PelaksanaSchema = strictObject({
	...PelaksanaFields,
	nomorUrut: _default(PelaksanaFields.nomorUrut, 1),
	isPengikut: _default(PelaksanaFields.isPengikut, 0),
	eselon: _default(PelaksanaFields.eselon, 6)
});

const PerjalananDinasFields = {
	notaDinasPdId: nullish(uuidv7()),
	isLanjutan: int32().check(nonnegative()),
	withSpd: int32().check(nonnegative()),
	tingkatPd: string().check(trim(), minLength(1), maxLength(63)),
	maksudPd: string().check(trim(), minLength(1), maxLength(511)),
	maksudPdLanjutan: nullish(string().check(trim(), minLength(1), maxLength(511))),
	tahun: int32().check(positive()),
	tanggalBerangkat: iso.date(),
	tanggalPulang: iso.date(),
	jumlahHari: int32().check(positive()),
	alatAngkut: string().check(trim(), minLength(1), maxLength(63)),
	tempatBerangkat: string().check(trim(), minLength(1), maxLength(255)),
	tempatTujuan: string().check(trim(), minLength(1), maxLength(255)),
	kopSuratId: nullish(uuidv7()),
	tanggal: iso.date(),
	namaTtd: string().check(trim(), minLength(1), maxLength(127)),
	jabatanTtd: nullish(string().check(trim(), minLength(1), maxLength(255))),
	pangkatTtd: nullish(string().check(trim(), minLength(1), maxLength(127))),
	nipTtd: nullish(asnNipSchema),
	tempatTtd: string().check(trim(), minLength(1), maxLength(127)),
	pegawaiTtdId: nullish(uuidv7()),
	klasifikasiId: uuidv7(),
	noTemplate: nullish(string().check(trim(), minLength(1), maxLength(127))),
	noUrut: int32().check(nonnegative()),
	penomoranId: uuidv7(),
	spdKopSuratId: nullish(uuidv7()),
	spdTanggal: nullish(iso.date()),
	spdNamaTtd: nullish(string().check(trim(), minLength(1), maxLength(127))),
	spdJabatanTtd: nullish(string().check(trim(), minLength(1), maxLength(255))),
	spdPangkatTtd: nullish(string().check(trim(), minLength(1), maxLength(127))),
	spdNipTtd: nullish(asnNipSchema),
	spdTempatTtd: nullish(string().check(trim(), minLength(1), maxLength(127))),
	spdPegawaiTtdId: nullish(uuidv7()),
	kodeRekening: nullish(string().check(trim(), minLength(1), maxLength(63))),
	subBlId: nullish(uuidv7()),
	skpdId: uuidv7(),
	akunId: nullish(uuidv7()),
	spdKlasifikasiId: nullish(uuidv7()),
	spdNoTemplate: nullish(string().check(trim(), minLength(1), maxLength(127))),
	spdNoUrut: int32().check(nonnegative()),
	spdPenomoranId: nullish(uuidv7()),
	pelaksana: array(PelaksanaSchema),
	dasar: array(string().check(trim(), minLength(1), maxLength(511))),
	tujuan: array(string().check(trim(), minLength(1), maxLength(511)))
};

export const PerjalananDinasCreateSchema = strictObject({
	...PerjalananDinasFields,
	notaDinasPdId: _default(PerjalananDinasFields.notaDinasPdId, null),
	nipTtd: _default(PerjalananDinasFields.nipTtd, null),
	pangkatTtd: _default(PerjalananDinasFields.pangkatTtd, null),
	isLanjutan: _default(PerjalananDinasFields.isLanjutan, 0),
	withSpd: _default(PerjalananDinasFields.withSpd, 0),
	maksudPdLanjutan: _default(PerjalananDinasFields.maksudPdLanjutan, null),
	kopSuratId: _default(PerjalananDinasFields.kopSuratId, null),
	noTemplate: _default(PerjalananDinasFields.noTemplate, null),
	noUrut: _default(PerjalananDinasFields.noUrut, 0),
	spdKopSuratId: _default(PerjalananDinasFields.spdKopSuratId, null),
	spdTanggal: _default(PerjalananDinasFields.spdTanggal, null),
	spdNamaTtd: _default(PerjalananDinasFields.spdNamaTtd, null),
	spdJabatanTtd: _default(PerjalananDinasFields.spdJabatanTtd, null),
	spdPangkatTtd: _default(PerjalananDinasFields.spdPangkatTtd, null),
	spdNipTtd: _default(PerjalananDinasFields.spdNipTtd, null),
	spdTempatTtd: _default(PerjalananDinasFields.spdTempatTtd, null),
	spdPegawaiTtdId: _default(PerjalananDinasFields.spdPegawaiTtdId, null),
	pegawaiTtdId: _default(PerjalananDinasFields.pegawaiTtdId, null),
	kodeRekening: _default(PerjalananDinasFields.kodeRekening, null),
	subBlId: _default(PerjalananDinasFields.subBlId, null),
	akunId: _default(PerjalananDinasFields.akunId, null),
	spdKlasifikasiId: _default(PerjalananDinasFields.spdKlasifikasiId, null),
	spdNoTemplate: _default(PerjalananDinasFields.spdNoTemplate, null),
	spdNoUrut: _default(PerjalananDinasFields.spdNoUrut, 0),
	spdPenomoranId: _default(PerjalananDinasFields.spdPenomoranId, null),
	tahun: _default(PerjalananDinasFields.tahun, getCurrentYear),
	pelaksana: array(PelaksanaSchema)
});

export const PerjalananDinasUpdateSchema = partial(
	strictObject({
		...PerjalananDinasFields,
		status: optional(perjalananDinasStatusSchema),
		spdStatus: optional(perjalananDinasStatusSchema)
	})
).check(
	refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong'),
	superRefine((data, ctx) => {
		const hasStatus = data.status !== undefined || data.spdStatus !== undefined;

		const hasOtherField = Object.entries(data).some(
			([key, value]) => key !== 'status' && key !== 'spdStatus' && value !== undefined
		);

		if (hasStatus && hasOtherField) {
			ctx.addIssue({
				code: 'custom',
				message: 'Pembaruan status tidak boleh digabung dengan bidang data lain'
			});
		}
	})
);

export const PerjalananDinasReportPelaksanaSchema = extend(
	strictObject({ tanggalMulai: iso.date(), tanggalAkhir: iso.date() }),
	pick(PerjalananDinasQuerySchema, { skpdId: true, status: true }).shape
);

export const PerjalananDinasRegisterSchema = strictObject({
	documentType: optional(enum_(['st', 'spd'])),
	action: _default(enum_(['register', 'unregister']), 'register')
});

export const PerjalananDinasProposeSchema = strictObject({
	documentType: optional(enum_(['st', 'spd'])),
	action: _default(enum_(['propose', 'cancel', 'reject']), 'propose')
});

export const PerjalananDinasFromNotaDinasSchema = strictObject({
	notaDinasPdId: uuidv7(),
	gunakanAi: _default(optional(boolean()), false)
});

export const PerjalananDinasRegisterBookQuerySchema = strictObject({
	skpdId: uuidv7(),
	tahun: coerce.number().check(int32(), positive()),
	nomorUrut: optional(coerce.number().check(int32(), nonnegative()))
});

export const PerjalananDinasRekapQuerySchema = strictObject({
	skpdId: uuidv7(),
	tahun: coerce.number().check(int32(), positive()),
	tanggalMulai: optional(iso.date()),
	tanggalAkhir: optional(iso.date()),
	pegawaiId: optional(uuidv7()),
	status: optional(
		union([
			coerce.number().check(statusSchema),
			array(coerce.number().check(statusSchema)).check(minLength(1))
		])
	)
}).check(
	refine(
		(data) => Boolean(data.tanggalMulai) === Boolean(data.tanggalAkhir),
		'Tanggal mulai dan tanggal akhir harus diisi bersamaan'
	),
	refine(
		(data) => !data.tanggalMulai || !data.tanggalAkhir || data.tanggalMulai <= data.tanggalAkhir,
		'Tanggal mulai tidak boleh melebihi tanggal akhir'
	)
);
