import type { jenisNaskah } from './penomoran.schema';

export type JenisNaskahRow = typeof jenisNaskah.$inferSelect;
export type JenisNaskahColumnKey = keyof JenisNaskahRow;
export type JenisNaskahInsert = typeof jenisNaskah.$inferInsert;
export type JenisNaskahInput = Omit<JenisNaskahInsert, 'id' | 'createdAt' | 'updatedAt' | 'status'>;
export type JenisNaskahUpdateInput = Partial<JenisNaskahInput & Pick<JenisNaskahInsert, 'status'>>;

export type FieldJenisNaskah = keyof JenisNaskahInsert;
