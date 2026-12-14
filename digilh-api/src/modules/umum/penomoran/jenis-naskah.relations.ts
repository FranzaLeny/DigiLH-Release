import { relations } from 'drizzle-orm';

import { jenisNaskah, penomoran } from './penomoran.schema';

export const jenisNaskahRelations = relations(jenisNaskah, ({ many }) => ({
	penomoran: many(penomoran, { relationName: 'penomoran_jenis_naskah' })
}));
