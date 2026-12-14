import {
	enum as _enum,
	boolean,
	extend,
	file,
	type input,
	int32,
	maxLength,
	mime,
	minLength,
	nullable,
	nullish,
	number,
	object,
	type output,
	partial,
	positive,
	refine,
	string,
	trim,
	uuidv7
} from 'zod/mini';

import { messages } from '@/shared/utils/validation/messages';

const TextStyleFields = {
	fontSize: int32(messages.int32).check(positive(messages.positive)),
	fontWeight: _enum(['normal', 'bold']),
	textAlign: _enum(['left', 'center', 'right']),
	fontFamily: string(messages.string),
	letterSpacing: number(messages.number),
	lineHeight: number(messages.number),
	textTransform: _enum(['uppercase', 'none']),
	fontStyle: _enum(['normal', 'italic'])
};

const TextStyleSchema = nullable(object(TextStyleFields));

const LogoStyleFields = {
	width: nullable(number(messages.number)),
	height: nullable(number(messages.number)),
	objectFit: _enum(['contain', 'cover'])
};

const LogoStyleSchema = nullable(object(LogoStyleFields));

const imageSchema = file(messages.file).check(
	mime(['image/png', 'image/jpeg', 'image/jpg', 'image/webp'], { error: 'Harus berupa gambar' })
);

const LogoUploadSchema = partial(
	object({
		topLogo1_file: nullable(imageSchema),
		topLogo2_file: nullable(imageSchema),
		bottomLogo1_file: nullable(imageSchema),
		bottomLogo2_file: nullable(imageSchema)
	})
);

const KopSuratFields = {
	skpdId: nullish(uuidv7(messages.uuid)),
	jenis: int32(messages.int32),
	nama: string(messages.string).check(trim(), minLength(1, messages.require)),
	topBaris1: nullable(
		string(messages.string).check(
			trim(),
			minLength(1, messages.require),
			maxLength(255, messages.maxLength(255))
		)
	),
	topBaris1Style: TextStyleSchema,
	topBaris2: nullable(
		string(messages.string).check(
			trim(),
			minLength(1, messages.require),
			maxLength(255, messages.maxLength(255))
		)
	),
	topBaris2Style: TextStyleSchema,
	topBaris3: nullable(
		string(messages.string).check(
			trim(),
			minLength(1, messages.require),
			maxLength(255, messages.maxLength(255))
		)
	),
	topBaris3Style: TextStyleSchema,
	topBaris4: nullable(
		string(messages.string).check(
			trim(),
			minLength(1, messages.require),
			maxLength(255, messages.maxLength(255))
		)
	),
	topBaris4Style: TextStyleSchema,
	topBaris5: nullable(
		string(messages.string).check(
			trim(),
			minLength(1, messages.require),
			maxLength(255, messages.maxLength(255))
		)
	),
	topBaris5Style: TextStyleSchema,
	topPemisah: nullable(boolean(messages.boolean)),
	topLogo1: nullable(string(messages.string).check(trim(), minLength(1, messages.require))),
	topLogo1Style: LogoStyleSchema,
	topLogo2: nullable(string(messages.string).check(trim(), minLength(1, messages.require))),
	topLogo2Style: LogoStyleSchema,

	bottomBaris1: nullable(
		string(messages.string).check(
			trim(),
			minLength(1, messages.require),
			maxLength(255, messages.maxLength(255))
		)
	),
	bottomBaris1Style: TextStyleSchema,
	bottomBaris2: nullable(
		string(messages.string).check(
			trim(),
			minLength(1, messages.require),
			maxLength(255, messages.maxLength(255))
		)
	),
	bottomBaris2Style: TextStyleSchema,
	bottomBaris3: nullable(
		string(messages.string).check(
			trim(),
			minLength(1, messages.require),
			maxLength(255, messages.maxLength(255))
		)
	),
	bottomBaris3Style: TextStyleSchema,
	bottomBaris4: nullable(
		string(messages.string).check(
			trim(),
			minLength(1, messages.require),
			maxLength(255, messages.maxLength(255))
		)
	),
	bottomBaris4Style: TextStyleSchema,
	bottomPemisah: nullable(boolean(messages.boolean)),
	bottomLogo1: nullable(string(messages.string).check(trim(), minLength(1, messages.require))),
	bottomLogo1Style: LogoStyleSchema,
	bottomLogo2: nullable(string(messages.string).check(trim(), minLength(1, messages.require))),
	bottomLogo2Style: LogoStyleSchema
};

export const KopSuratCreateSchema = object(KopSuratFields);

export const KopSuratCreateFormSchema = extend(KopSuratCreateSchema, LogoUploadSchema.shape);

export const KopSuratUpdateSchema = partial(object(KopSuratFields)).check(
	refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong')
);

export type InputCreateSchema = input<typeof KopSuratCreateFormSchema>;
export type OutputCreateSchema = output<typeof KopSuratCreateFormSchema>;
export type InputUpdateSchema = input<typeof KopSuratUpdateSchema>;
export type OutputUpdateSchema = output<typeof KopSuratUpdateSchema>;
