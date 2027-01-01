import {
	_default,
	optional,
	type output,
	strictObject,
	stringbool,
	superRefine,
	uuidv7
} from 'zod/mini';

export const LaporanRakQuery = strictObject({
	jadwalId: optional(uuidv7()),
	skpdId: optional(uuidv7()),
	rkaSubGiatId: optional(uuidv7())
});

const superRefineFilter = superRefine<Partial<output<typeof LaporanRakQuery>>>((data, ctx) => {
	const hasSubGiat = !!data.rkaSubGiatId;
	const hasJadwalAndSkpd = !!(data.jadwalId && data.skpdId);

	if (!hasSubGiat && !hasJadwalAndSkpd) {
		ctx.addIssue({
			code: 'custom',
			message: 'Wajib mengirimkan rkaSubGiatId atau kombinasi jadwalId dan skpdId'
		});
	}
});

export const LaporanRakQuerySchema = LaporanRakQuery.check(superRefineFilter);

export const FormRakPerencanaanQuery = strictObject({
	jadwalId: optional(uuidv7()),
	skpdId: optional(uuidv7()),
	rkaSkpdId: optional(uuidv7()),
	rkaSubGiatId: optional(uuidv7()),
	withZeroData: _default(stringbool(), false)
});

const superRefineFormFilter = superRefine<Partial<output<typeof FormRakPerencanaanQuery>>>(
	(data, ctx) => {
		const hasSubGiat = !!data.rkaSubGiatId;
		const hasRkaSkpd = !!data.rkaSkpdId;
		const hasJadwalAndSkpd = !!(data.jadwalId && data.skpdId);

		if (!hasSubGiat && !hasRkaSkpd && !hasJadwalAndSkpd) {
			ctx.addIssue({
				code: 'custom',
				message: 'Wajib mengirimkan rkaSubGiatId, rkaSkpdId, atau kombinasi jadwalId dan skpdId'
			});
		}
	}
);

export const FormRakPerencanaanQuerySchema = FormRakPerencanaanQuery.check(superRefineFormFilter);
