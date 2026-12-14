import { optional, type output, strictObject, superRefine, uuidv7 } from 'zod/mini';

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
