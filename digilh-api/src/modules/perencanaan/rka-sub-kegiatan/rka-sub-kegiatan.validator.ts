import {
	_default,
	array,
	coerce,
	extend,
	int32,
	maximum,
	maxLength,
	minimum,
	minLength,
	nullish,
	number,
	optional,
	type output,
	partial,
	positive,
	refine,
	strictObject,
	string,
	stringbool,
	superRefine,
	trim,
	uuidv7
} from 'zod/mini';

import { getCurrentYear } from '@core/utils/date';
import { OffsetSchemaShape } from '@/core/validators/zod';

export const RkaSubGiatParamSchema = strictObject({ id: uuidv7() });

const queryFields = {
	rkaGiatId: optional(uuidv7()),
	rkaSkpdId: optional(uuidv7()),
	jadwalId: optional(uuidv7()),
	tahun: _default(coerce.number().check(int32(), positive()), getCurrentYear),
	skpdId: optional(uuidv7()),
	subSkpdId: optional(uuidv7())
};

const RkaSubGiatBaseQuerySchema = strictObject(queryFields);
const superCheck = superRefine<Partial<output<typeof RkaSubGiatBaseQuerySchema>>>((data, ctx) => {
	const isValid = !!(
		data.rkaGiatId ||
		data.rkaSkpdId ||
		((data.tahun || data.jadwalId) && (data.skpdId || data.subSkpdId))
	);

	if (isValid) return;
	ctx.addIssue({
		code: 'custom',
		message:
			'harus memilih minimal salah satu dari (tahun dan skpdId) atau (tahun dan subSkpdId) atau (jadwalId dan skpdId) atau (jadwalId dan subSkpdId) atau rkaGiatId atau rkaSkpdId',
		path: ['tahun', 'skpdId', 'subSkpdId', 'jadwalId', 'rkaGiatId', 'rkaSkpdId']
	});
});
export const RkaSubGiatListQuerySchema = extend(RkaSubGiatBaseQuerySchema, OffsetSchemaShape).check(
	superCheck
);

export const RkaSubGiatCountSchema = extend(RkaSubGiatBaseQuerySchema, {
	search: OffsetSchemaShape.search,
	sort: OffsetSchemaShape.sort
});

const numberIdSchema = int32().check(positive());

const budgetSchema = number().check(minimum(0));

const string63Schema = string().check(trim(), minLength(1), maxLength(63));

const string255Schema = string().check(trim(), minLength(1), maxLength(255));

const string511Schema = string().check(trim(), minLength(1), maxLength(511));

const RkaSubGiatFields = {
	sipdDaerahId: nullish(numberIdSchema),
	sipdBidurId: nullish(numberIdSchema),
	sipdSkpdId: nullish(numberIdSchema),
	sipdSubSkpdId: nullish(numberIdSchema),
	sipdProgramId: nullish(numberIdSchema),
	sipdGiatId: nullish(numberIdSchema),
	sipdSubGiatId: nullish(numberIdSchema),
	sipdBlId: nullish(numberIdSchema),
	sipdSubBlId: nullish(numberIdSchema),

	daerahId: uuidv7(),
	bidurId: uuidv7(),
	skpdId: uuidv7(),
	subSkpdId: uuidv7(),
	programId: uuidv7(),
	giatId: uuidv7(),
	subGiatId: uuidv7(),
	rkaGiatId: uuidv7(),
	rkaSkpdId: uuidv7(),
	rkaSkpdMurniId: nullish(uuidv7()),
	rkaGiatMurniId: nullish(uuidv7()),
	rkaSubGiatMurniId: nullish(uuidv7()),

	jadwalId: uuidv7(),
	jadwalMurniId: nullish(uuidv7()),

	waktuAwal: int32().check(positive(), maximum(12)),
	waktuAkhir: int32().check(positive(), maximum(12)),
	outputTeks: nullish(string511Schema),

	kodeUrusan: string63Schema,
	namaUrusan: string511Schema,
	kodeBidur: string63Schema,
	namaBidur: string511Schema,
	kodeSkpd: string63Schema,
	namaSkpd: string511Schema,
	kodeSubSkpd: nullish(string63Schema),
	namaSubSkpd: nullish(string511Schema),
	kodeProgram: string63Schema,
	namaProgram: string511Schema,
	kodeGiat: string63Schema,
	namaGiat: string511Schema,
	kodeSubGiat: string63Schema,
	namaSubGiat: string511Schema,

	kodeSbl: string63Schema,

	pagu: budgetSchema,
	paguMurni: budgetSchema,
	paguIndikatif: budgetSchema,
	paguNDepan: budgetSchema,
	paguNLalu: budgetSchema,
	paguN2Depan: budgetSchema,
	paguN2Lalu: budgetSchema,
	rkpdMurni: budgetSchema,
	rkpdPak: budgetSchema,
	kuaMurni: budgetSchema,
	kuaPak: budgetSchema
};

const RkaSubGiatDanaInputSchema = strictObject({
	sumberDanaId: uuidv7(),
	pagu: budgetSchema,
	sipdId: nullish(numberIdSchema),
	sipdSumberDanaId: nullish(numberIdSchema),
	kode: string63Schema,
	nama: string255Schema
});

const RkaSubGiatLabelInputSchema = strictObject({
	namaLabelPusat: nullish(string511Schema),
	namaLabelProv: nullish(string511Schema),
	namaLabelKabKota: nullish(string511Schema),
	sipdId: nullish(numberIdSchema),
	sipdLabelPusatId: nullish(numberIdSchema),
	sipdLabelProvId: nullish(numberIdSchema),
	sipdLabelKabKotaId: nullish(numberIdSchema)
});

const RkaSubGiatLokasiInputSchema = strictObject({
	namaKabKota: nullish(string255Schema),
	namaCamat: nullish(string255Schema),
	namaLurah: nullish(string255Schema),
	kabKotaId: nullish(uuidv7()),
	camatId: nullish(uuidv7()),
	lurahId: nullish(uuidv7()),
	sipdId: nullish(numberIdSchema),
	sipdKabKotaId: nullish(numberIdSchema),
	sipdCamatId: nullish(numberIdSchema),
	sipdLurahId: nullish(numberIdSchema)
});

const RkaSubGiatOutputInputSchema = strictObject({
	tolakUkur: nullish(string511Schema),
	target: nullish(string255Schema),
	satuan: nullish(string63Schema),
	targetTeks: nullish(string511Schema),
	tolakUkurSub: nullish(string511Schema),
	targetSub: nullish(int32()),
	satuanSub: nullish(string63Schema),
	targetSubTeks: nullish(string511Schema),
	sipdId: nullish(numberIdSchema)
});

const RkaSubGiatTagInputSchema = strictObject({
	tag: string().check(trim(), minLength(1), maxLength(255)),
	sipdId: nullish(numberIdSchema)
});

export const RkaSubGiatCreateSchema = strictObject({
	...RkaSubGiatFields,
	dana: nullish(array(RkaSubGiatDanaInputSchema)),
	label: nullish(array(RkaSubGiatLabelInputSchema)),
	lokasi: nullish(array(RkaSubGiatLokasiInputSchema)),
	output: nullish(array(RkaSubGiatOutputInputSchema)),
	tag: nullish(array(RkaSubGiatTagInputSchema))
});

export const RkaSubGiatUpdateSchema = partial(
	strictObject({
		...RkaSubGiatFields,
		dana: nullish(array(RkaSubGiatDanaInputSchema)),
		label: nullish(array(RkaSubGiatLabelInputSchema)),
		lokasi: nullish(array(RkaSubGiatLokasiInputSchema)),
		output: nullish(array(RkaSubGiatOutputInputSchema)),
		tag: nullish(array(RkaSubGiatTagInputSchema)),
		kunciBl: int32().check(maximum(1), minimum(0)),
		kunciBlRinci: int32().check(maximum(1), minimum(0))
	})
).check(
	refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong'),
	superRefine((data, ctx) => {
		const lockFields = ['kunciBl', 'kunciBlRinci'];
		const keys = Object.keys(data);
		const hasLockFields = keys.some((key) => lockFields.includes(key));
		const hasDataFields = keys.some((key) => !lockFields.includes(key));

		if (hasLockFields && hasDataFields) {
			ctx.addIssue({
				code: 'custom',
				message: 'Pembaruan kunci tidak boleh digabung dengan bidang data lain'
			});
		}

		if (hasLockFields && !hasDataFields) {
			const lockCount = keys.filter((key) => lockFields.includes(key)).length;
			if (lockCount > 1) {
				ctx.addIssue({ code: 'custom', message: 'Hanya boleh mengubah salah satu field kunci' });
			}
		}
	})
);

export const RkaSubGiatFindByIdParamsSchema = strictObject({
	withRelations: _default(stringbool(), true)
});
