import {
	_default,
	array,
	coerce,
	int32,
	maximum,
	maxLength,
	minLength,
	nullish,
	optional,
	overwrite,
	positive,
	refine,
	regex,
	strictObject,
	string,
	trim,
	union
} from 'zod/mini';

import { STATUS_VALUES } from '../constants/status';

export const REGEX_ASN =
	/^\d{4}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{4}(0[1-9]|1[0-2]|2[1-9])[12]\d{3}$/;

export const asnNipSchema = string().check(
	trim(),
	overwrite((val) => val.replace(/\D/g, '')), // Hapus spasi, titik, atau strip
	regex(REGEX_ASN, {
		error: 'Format NIP PNS atau NI PPPK tidak valid (harus 18 digit sesuai ketentuan BKN)'
	})
);

const stringSchema = string().check(trim(), minLength(1), maxLength(63));

export const OffsetSchemaShape = {
	page: _default(coerce.number().check(int32(), positive()), 1),
	limit: _default(coerce.number().check(int32(), positive(), maximum(1000)), 10),
	search: optional(stringSchema),
	sort: optional(union([stringSchema, array(stringSchema).check(minLength(2))]))
};

export const OffsetSchema = strictObject(OffsetSchemaShape);

export const statusSchema = int32().check(
	refine((v) => STATUS_VALUES.includes(v), 'Status tidak valid')
);

export const enumStatus = (status = STATUS_VALUES) =>
	coerce
		.number()
		.check(
			refine((v) => status.includes(v), { error: `Pilih salah satu status ${status.join(', ')}` })
		);

export const statusStringSchema = coerce.number().check(statusSchema);

export const biayaSchema = string().check(
	trim(),
	minLength(1),
	regex(/^\d+(\.\d{1,2})?$/, 'Biaya harus berupa angka desimal non-negatif')
);

export const latitudeSchema = nullish(
	string().check(
		trim(),
		minLength(1),
		refine(
			(v) => /^-?\d+(\.\d+)?$/.test(v) && Number(v) >= -90 && Number(v) <= 90,
			'Latitude harus berupa angka antara -90 dan 90'
		)
	)
);

export const longitudeSchema = nullish(
	string().check(
		trim(),
		minLength(1),
		refine(
			(v) => /^-?\d+(\.\d+)?$/.test(v) && Number(v) >= -180 && Number(v) <= 180,
			'Longitude harus berupa angka antara -180 dan 180'
		)
	)
);

export const suhuUdaraSchema = nullish(
	string().check(
		trim(),
		minLength(1),
		regex(/^-?\d{1,4}(\.\d{1,2})?$/, 'Suhu udara harus berupa angka valid (maksimal 2 desimal)')
	)
);
