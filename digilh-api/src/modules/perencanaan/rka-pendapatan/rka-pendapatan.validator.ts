import {
	_default,
	coerce,
	int32,
	maximum,
	maxLength,
	minimum,
	minLength,
	number,
	optional,
	type output,
	partial,
	positive,
	refine,
	strictObject,
	string,
	superRefine,
	trim,
	uuidv7
} from 'zod/mini';

export const RkaPendapatanParamSchema = strictObject({ id: uuidv7() });

export const RkaPendapatanListQuerySchema = strictObject({
	page: _default(coerce.number().check(int32(), positive()), 1),
	limit: _default(coerce.number().check(int32(), positive(), maximum(100)), 50),
	unitId: optional(uuidv7()),
	skpdId: uuidv7(),
	jadwalId: uuidv7()
});

const RkaPendapatanFields = {
	tahun: int32().check(minimum(2000)),
	daerahId: uuidv7(),
	unitId: uuidv7(),
	skpdId: uuidv7(),
	rkaSkpdId: uuidv7(),
	akunId: uuidv7(),
	uraian: string().check(trim(), minLength(3), maxLength(500)),
	keterangan: optional(string().check(trim(), maxLength(500))),
	jadwalId: uuidv7(),
	volume: coerce.number().check(refine((val) => val > 0, 'Volume harus > 0')),
	satuan: string().check(trim(), minLength(1)),
	nilai: number().check(minimum(0)),
	volumeMurni: optional(coerce.number().check(refine((val) => val > 0, 'Volume harus > 0'))),
	satuanMurni: optional(string().check(trim(), minLength(1))),
	nilaiMurni: optional(number().check(minimum(0)))
};

const RkaPendapatanBaseSchema = strictObject(RkaPendapatanFields);
const superCheck = superRefine<Partial<output<typeof RkaPendapatanBaseSchema>>>((data, ctx) => {
	const isRequiredComplete =
		data.volume !== undefined || data.satuan !== undefined || data.nilai !== undefined;
	const isMurniComplete =
		data.volumeMurni !== undefined || data.satuanMurni !== undefined || data.nilaiMurni !== undefined;
	const keysRequired = [
		['volume', isRequiredComplete && data.volume === undefined],
		['satuan', isRequiredComplete && data.satuan === undefined],
		['nilai', isRequiredComplete && data.nilai === undefined],
		['volumeMurni', isMurniComplete && data.volumeMurni === undefined],
		['satuanMurni', isMurniComplete && data.satuanMurni === undefined],
		['nilaiMurni', isMurniComplete && data.nilaiMurni === undefined]
	] as const;

	keysRequired.forEach(([key, condition]) => {
		if (condition) {
			ctx.addIssue({
				code: 'custom',
				message: `${key} wajib diisi (atau lengkapi grup Murni)`,
				path: [key]
			});
		}
	});
});

export const RkaPendapatanCreateSchema = RkaPendapatanBaseSchema.check(superCheck);

export const RkaPendapatanUpdateSchema = partial(RkaPendapatanBaseSchema).check(
	refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong'),
	superCheck
);
