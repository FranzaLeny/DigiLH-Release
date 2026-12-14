import { type input, nonnegative, number, object, type output, uuidv7 } from 'zod/mini';

import { messages } from '@/shared/utils/validation/messages';

export const RkaSkpdUpdateSchema = object({
	batasanPagu: number(messages.number).check(nonnegative(messages.nonnegative))
});

export const RkaSkpdAssignTapdSchema = object({ tapdId: uuidv7(messages.uuid) });

export type InputUpdateSchema = input<typeof RkaSkpdUpdateSchema>;
export type OutputUpdateSchema = output<typeof RkaSkpdUpdateSchema>;

export type InputAssignTapdSchema = input<typeof RkaSkpdAssignTapdSchema>;
export type OutputAssignTapdSchema = output<typeof RkaSkpdAssignTapdSchema>;
