import {
	enum as _enum,
	type input,
	maxLength,
	minLength,
	nullable,
	object,
	type output,
	partial,
	refine,
	string,
	superRefine,
	trim,
	uuidv7
} from 'zod/mini';

import { messages } from '@/shared/utils/validation/messages';

const SkpdFields = {
	kode: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(63, messages.maxLength(63))
	),
	nama: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(255, messages.maxLength(255))
	),
	singkatan: nullable(
		string(messages.string).check(
			trim(),
			minLength(1, messages.require),
			maxLength(63, messages.maxLength(63))
		)
	),
	skpdId: nullable(uuidv7(messages.uuid)),
	jenisSkpd: _enum(['SKPD', 'SUB-SKPD', 'SUB-UNIT'])
};

export const SkpdCreateSchema = object(SkpdFields).check(
	superRefine((data, ctx) => {
		const { jenisSkpd, skpdId } = data;
		if (jenisSkpd !== undefined && jenisSkpd !== 'SKPD' && !skpdId) {
			ctx.addIssue({ code: 'custom', message: 'Harus diisi', path: ['skpdId'] });
		}
	})
);

export const SkpdUpdateSchema = partial(object(SkpdFields)).check(
	refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong'),
	superRefine((data, ctx) => {
		const { jenisSkpd, skpdId } = data;
		if (jenisSkpd !== undefined && jenisSkpd !== 'SKPD' && !skpdId) {
			ctx.addIssue({ code: 'custom', message: 'Harus diisi', path: ['skpdId'] });
		}
	})
);

export type InputCreateSchema = input<typeof SkpdCreateSchema>;
export type OutputCreateSchema = output<typeof SkpdCreateSchema>;
export type InputUpdateSchema = input<typeof SkpdUpdateSchema>;
export type OutputUpdateSchema = output<typeof SkpdUpdateSchema>;
