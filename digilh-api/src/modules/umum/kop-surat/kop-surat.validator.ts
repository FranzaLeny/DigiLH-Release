import {
	_default,
	array,
	boolean,
	coerce,
	enum as enum_,
	extend,
	int32,
	maxLength,
	minLength,
	nullable,
	nullish,
	number,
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

import { OffsetSchema, statusSchema } from '@/core/validators/zod';

export const KopSuratParamSchema = strictObject({ id: uuidv7() });

const TextStyleFields = {
	fontSize: int32().check(positive()),
	fontWeight: enum_(['normal', 'bold']),
	fontStyle: enum_(['normal', 'italic']),
	textAlign: enum_(['left', 'center', 'right']),
	fontFamily: string().check(trim(), maxLength(63)),
	letterSpacing: number(),
	lineHeight: number(),
	textTransform: enum_(['uppercase', 'none'])
};

export const TextStyleSchema = nullable(
	strictObject({
		...TextStyleFields,
		fontSize: _default(TextStyleFields.fontSize, 12),
		fontWeight: _default(TextStyleFields.fontWeight, 'normal'),
		fontStyle: _default(TextStyleFields.fontStyle, 'normal'),
		textAlign: _default(TextStyleFields.textAlign, 'left'),
		fontFamily: _default(TextStyleFields.fontFamily, 'Arial'),
		letterSpacing: _default(TextStyleFields.letterSpacing, 0),
		lineHeight: _default(TextStyleFields.lineHeight, 1),
		textTransform: _default(TextStyleFields.textTransform, 'none')
	})
);

const LogoStyleFields = {
	width: number(),
	height: number(),
	objectFit: enum_(['contain', 'cover'])
};

export const LogoStyleSchema = nullable(
	strictObject({
		...LogoStyleFields,
		width: _default(LogoStyleFields.width, 2),
		height: _default(LogoStyleFields.height, 2),
		objectFit: _default(LogoStyleFields.objectFit, 'contain')
	})
);

export const KopSuratPaginationSchema = partial(
	extend(OffsetSchema, {
		search: string().check(trim(), maxLength(63)),
		skpdId: uuidv7(),
		jenis: coerce.number().check(int32()),
		isDefault: coerce.number().check(int32()),
		status: union([
			coerce.number().check(statusSchema),
			array(coerce.number().check(statusSchema)).check(minLength(2))
		])
	})
);

export const KopSuratCountSchema = pick(KopSuratPaginationSchema, {
	search: true,
	skpdId: true,
	jenis: true,
	isDefault: true,
	status: true
});

const KopSuratFields = {
	skpdId: nullish(uuidv7()),
	jenis: int32(),
	nama: string().check(trim(), minLength(1), maxLength(255)),
	topBaris1: string().check(trim(), minLength(1), maxLength(255)),
	topBaris1Style: TextStyleSchema,
	topBaris2: nullish(string().check(trim(), minLength(1), maxLength(255))),
	topBaris2Style: TextStyleSchema,
	topBaris3: nullish(string().check(trim(), minLength(1), maxLength(255))),
	topBaris3Style: TextStyleSchema,
	topBaris4: nullish(string().check(trim(), minLength(1), maxLength(255))),
	topBaris4Style: TextStyleSchema,
	topBaris5: nullish(string().check(trim(), minLength(1), maxLength(255))),
	topBaris5Style: TextStyleSchema,
	topBaris6: nullish(string().check(trim(), minLength(1), maxLength(255))),
	topBaris6Style: TextStyleSchema,
	topPemisah: nullish(boolean()),
	topLogo1: nullish(string().check(trim(), minLength(1), maxLength(511))),
	topLogo1Style: LogoStyleSchema,
	topLogo2: nullish(string().check(trim(), minLength(1), maxLength(511))),
	topLogo2Style: LogoStyleSchema,
	bottomBaris1: nullish(string().check(trim(), minLength(1), maxLength(255))),
	bottomBaris1Style: TextStyleSchema,
	bottomBaris2: nullish(string().check(trim(), minLength(1), maxLength(255))),
	bottomBaris2Style: TextStyleSchema,
	bottomBaris3: nullish(string().check(trim(), minLength(1), maxLength(255))),
	bottomBaris3Style: TextStyleSchema,
	bottomBaris4: nullish(string().check(trim(), minLength(1), maxLength(255))),
	bottomBaris4Style: TextStyleSchema,
	bottomPemisah: nullish(boolean()),
	bottomLogo1: nullish(string().check(trim(), minLength(1), maxLength(511))),
	bottomLogo1Style: LogoStyleSchema,
	bottomLogo2: nullish(string().check(trim(), minLength(1), maxLength(511))),
	bottomLogo2Style: LogoStyleSchema
};

export const KopSuratCreateSchema = strictObject({
	...KopSuratFields,
	topBaris2Style: _default(KopSuratFields.topBaris2Style, null),
	topBaris3Style: _default(KopSuratFields.topBaris3Style, null),
	topBaris4Style: _default(KopSuratFields.topBaris4Style, null),
	topBaris5Style: _default(KopSuratFields.topBaris5Style, null),
	topBaris6Style: _default(KopSuratFields.topBaris6Style, null),
	topLogo1Style: _default(KopSuratFields.topLogo1Style, null),
	topLogo2Style: _default(KopSuratFields.topLogo2Style, null),
	bottomBaris1Style: _default(KopSuratFields.bottomBaris1Style, null),
	bottomBaris2Style: _default(KopSuratFields.bottomBaris2Style, null),
	bottomBaris3Style: _default(KopSuratFields.bottomBaris3Style, null),
	bottomBaris4Style: _default(KopSuratFields.bottomBaris4Style, null),
	bottomLogo1Style: _default(KopSuratFields.bottomLogo1Style, null),
	bottomLogo2Style: _default(KopSuratFields.bottomLogo2Style, null)
});

export const KopSuratUpdateSchema = partial(
	strictObject({ ...KopSuratFields, status: statusSchema, isDefault: int32() })
).check(
	refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong'),
	superRefine((data, ctx) => {
		const hasStatus = data.status !== undefined;
		const hasDefault = data.isDefault !== undefined;

		const hasOtherField = Object.entries(data).some(
			([key, value]) =>
				key !== 'status' &&
				key !== 'isDefault' &&
				!(key === 'skpdId' && hasDefault) &&
				value !== undefined
		);

		if (hasStatus && (hasDefault || hasOtherField)) {
			ctx.addIssue({
				code: 'custom',
				message: 'Pembaruan status tidak boleh digabung dengan bidang lain'
			});
		}
		if (hasDefault && (hasStatus || hasOtherField)) {
			ctx.addIssue({
				code: 'custom',
				message: 'Pembaruan default tidak boleh digabung dengan bidang lain'
			});
		}
	})
);

export const GetDefaultKopSuratQuerySchema = partial(strictObject({ skpdId: uuidv7() }));
