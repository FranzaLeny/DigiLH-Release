import {
	_default,
	enum as _enum,
	int32,
	maximum,
	maxLength,
	minimum,
	minLength,
	nonnegative,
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
	uuidv7
} from 'zod/mini';

import { JENIS_BL_VALUES } from '@/core/constants/belanja';

export const RkaSubGiatRinciParamSchema = strictObject({ id: uuidv7() });

export const RkaSubGiatRinciListQuerySchema = strictObject({ rkaSubGiatId: uuidv7() });

const string511Schema = string().check(trim(), minLength(1), maxLength(511));
const string255Schema = string().check(trim(), minLength(1), maxLength(255));
const string63Schema = string().check(trim(), minLength(1), maxLength(63));
const numberIdSchema = int32().check(positive());
const nonnegativeNumberSchema = number().check(nonnegative());
const pajakSchema = number().check(minimum(0), maximum(100));
const smallintSchema = int32().check(minimum(0), maximum(10));
const jenisBlSchema = _enum(JENIS_BL_VALUES);

interface VolumeSatuanInput {
	vol1?: number | null;
	vol2?: number | null;
	vol3?: number | null;
	vol4?: number | null;
	sat1?: string | null;
	sat2?: string | null;
	sat3?: string | null;
	sat4?: string | null;
}

const validateVolumeSatuanPairs = (
	data: VolumeSatuanInput,
	ctx: Parameters<Parameters<typeof superRefine<VolumeSatuanInput>>[0]>[1]
) => {
	if (data.vol1 === 0) {
		if (
			(data.vol2 !== null && data.vol2 !== undefined && data.vol2 > 0) ||
			(data.vol3 !== null && data.vol3 !== undefined && data.vol3 > 0) ||
			(data.vol4 !== null && data.vol4 !== undefined && data.vol4 > 0) ||
			data.sat2 ||
			data.sat3 ||
			data.sat4
		) {
			ctx.addIssue({
				code: 'custom',
				message: 'Volume dan satuan tingkat 2-4 tidak boleh diisi jika volume 1 bernilai 0',
				path: ['vol1']
			});
		}
		return;
	}

	if (data.vol1 !== undefined && data.vol1 !== null && data.vol1 > 0 && data.sat1 === null) {
		ctx.addIssue({
			code: 'custom',
			message: 'Satuan 1 harus diisi jika volume 1 diisi',
			path: ['sat1']
		});
	}

	const pairs: Array<[number, number | null | undefined, string | null | undefined]> = [
		[2, data.vol2, data.sat2],
		[3, data.vol3, data.sat3],
		[4, data.vol4, data.sat4]
	];

	for (const [idx, vol, sat] of pairs) {
		const hasVol = vol !== undefined && vol !== null && vol > 0;
		const hasSat = Boolean(sat);
		if (hasVol && !hasSat) {
			ctx.addIssue({
				code: 'custom',
				message: `Satuan ${idx} harus diisi jika volume ${idx} diisi`,
				path: [`sat${idx}`]
			});
		}
		if (hasSat && !hasVol) {
			ctx.addIssue({
				code: 'custom',
				message: `Volume ${idx} harus lebih dari 0 jika satuan ${idx} diisi`,
				path: [`vol${idx}`]
			});
		}
	}
};

const RkaSubGiatRinciBaseFields = {
	rkaSubGiatId: uuidv7(),

	keteranganId: uuidv7(),
	kelompokId: uuidv7(),
	rkaSubGiatDanaId: uuidv7(),

	sipdId: nullish(numberIdSchema),
	sipdUnikId: nullish(string63Schema),
	sipdAkunId: nullish(numberIdSchema),
	sipdDanaId: nullish(numberIdSchema),
	sipdStandarHargaId: nullish(numberIdSchema),
	sipdBltId: nullish(numberIdSchema),
	sipdJenisUsulId: nullish(numberIdSchema),
	sipdStandarNfsId: nullish(numberIdSchema),
	sipdUsulanId: nullish(numberIdSchema),

	akunId: uuidv7(),
	jenisBl: jenisBlSchema,
	kodeAkun: optional(string63Schema),
	isLokusAkun: nullish(smallintSchema),
	lokusAkunTeks: nullish(string511Schema),

	kuaMurni: nullish(string255Schema),
	kuaPak: nullish(string255Schema),

	standarHargaId: nullish(uuidv7()),
	kodeStandarHarga: nullish(string63Schema),
	namaStandarHarga: nullish(string511Schema),
	namaStandarNfs: nullish(string511Schema),
	namaJenisUsul: nullish(string511Schema),
	namaUsulan: nullish(string511Schema),

	koefisien: optional(string255Schema),
	koefisienMurni: optional(string255Schema),

	spek: nullish(string511Schema),
	sat1: string63Schema,
	sat2: nullish(string63Schema),
	sat3: nullish(string63Schema),
	sat4: nullish(string63Schema),

	vol1: number().check(positive()),
	vol2: nullish(nonnegativeNumberSchema),
	vol3: nullish(nonnegativeNumberSchema),
	vol4: nullish(nonnegativeNumberSchema),
	volume: optional(nonnegativeNumberSchema),
	volumeMurni: optional(nonnegativeNumberSchema),

	hargaSatuan: nonnegativeNumberSchema,
	hargaSatuanMurni: optional(nonnegativeNumberSchema),
	pajak: _default(pajakSchema, 0),
	pajakMurni: optional(pajakSchema),
	totalHarga: optional(nonnegativeNumberSchema),
	totalHargaMurni: optional(nonnegativeNumberSchema),

	setSisaKontrak: _default(smallintSchema, 0),
	sshLocked: _default(smallintSchema, 0)
};

export const RkaSubGiatRinciCreateSchema = strictObject({ ...RkaSubGiatRinciBaseFields }).check(
	superRefine((data, ctx) => {
		validateVolumeSatuanPairs(data, ctx);
	})
);

const {
	rkaSubGiatId: _rkaSubGiatId,
	hargaSatuanMurni: _hargaSatuanMurni,
	pajakMurni: _pajakMurni,
	totalHargaMurni: _totalHargaMurni,
	volumeMurni: _volumeMurni,
	koefisienMurni: _koefisienMurni,
	...RkaSubGiatRinciUpdatableFields
} = RkaSubGiatRinciBaseFields;

export const RkaSubGiatRinciUpdateSchema = partial(
	strictObject({
		...RkaSubGiatRinciUpdatableFields,
		vol1: nonnegativeNumberSchema,
		sat1: nullish(string63Schema),
		pajak: optional(pajakSchema),
		setSisaKontrak: smallintSchema,
		sshLocked: smallintSchema
	})
).check(
	refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong'),
	superRefine((data, ctx) => {
		validateVolumeSatuanPairs(data, ctx);
	})
);
