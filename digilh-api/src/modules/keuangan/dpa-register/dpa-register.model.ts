import type { dpaRegister } from './dpa-register.schema';

export type DpaRegisterRow = typeof dpaRegister.$inferSelect;
export type DpaRegisterColumnKey = keyof DpaRegisterRow;
export type DpaRegisterInsert = typeof dpaRegister.$inferInsert;
