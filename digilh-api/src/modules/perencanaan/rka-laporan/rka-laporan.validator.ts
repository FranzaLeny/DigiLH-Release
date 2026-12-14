import {
	_default,
	array,
	optional,
	pipe,
	refine,
	strictObject,
	stringbool,
	transform,
	union,
	uuidv7
} from 'zod/mini';

export const LaporanBlSubGiatQuerySchema = strictObject({
	rkaSubGiatId: optional(
		pipe(
			union([uuidv7(), array(uuidv7())]),
			transform((value) => (Array.isArray(value) && value.length === 1 ? value[0] : value))
		)
	),
	rkaSkpdId: optional(uuidv7()),
	skpdId: optional(uuidv7()),
	jadwalId: optional(uuidv7()),
	withZeroData: _default(stringbool(), true)
}).check(
	refine((data) => {
		const hasSubGiat = !!data.rkaSubGiatId;
		const hasRkaSkpd = !!data.rkaSkpdId;
		const hasSkpdAndJadwal = !!(data.skpdId && data.jadwalId);
		return hasSubGiat || hasRkaSkpd || hasSkpdAndJadwal;
	}, 'Parameter rkaSubGiatId, rkaSkpdId, atau kombinasi skpdId dan jadwalId wajib dikirimkan.')
);

export const LaporanPendapatanSkpdQuerySchema = strictObject({
	rkaSkpdId: optional(uuidv7()),
	skpdId: optional(uuidv7()),
	jadwalId: optional(uuidv7())
}).check(
	refine((data) => {
		const hasRkaSkpd = !!data.rkaSkpdId;
		const hasSkpdAndJadwal = !!(data.skpdId && data.jadwalId);
		return hasRkaSkpd || hasSkpdAndJadwal;
	}, 'Parameter rkaSkpdId atau kombinasi skpdId dan jadwalId wajib dikirimkan.')
);

export const LaporanBlSkpdQuerySchema = strictObject({
	rkaSkpdId: optional(uuidv7()),
	subSkpdId: optional(uuidv7()),
	skpdId: optional(uuidv7()),
	jadwalId: optional(uuidv7()),
	withZeroData: _default(stringbool(), true)
}).check(
	refine((data) => {
		const hasRkaSkpd = !!data.rkaSkpdId;
		const hasSkpdAndJadwal = !!(data.skpdId && data.jadwalId);
		return hasRkaSkpd || hasSkpdAndJadwal;
	}, 'Parameter rkaSkpdId atau kombinasi skpdId dan jadwalId wajib dikirimkan.')
);

export const LaporanRingkasanSkpdQuerySchema = strictObject({
	rkaSkpdId: optional(uuidv7()),
	skpdId: optional(uuidv7()),
	jadwalId: optional(uuidv7())
}).check(
	refine((data) => {
		const hasRkaSkpd = !!data.rkaSkpdId;
		const hasSkpdAndJadwal = !!(data.skpdId && data.jadwalId);
		return hasRkaSkpd || hasSkpdAndJadwal;
	}, 'Parameter rkaSkpdId atau kombinasi skpdId dan jadwalId wajib dikirimkan.')
);
