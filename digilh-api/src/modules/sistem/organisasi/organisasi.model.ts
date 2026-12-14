import type { organisasi, subOrganisasi } from './organisasi.schema';

export type OrganisasiRow = typeof organisasi.$inferSelect;
export type OrganisasiInsert = typeof organisasi.$inferInsert;

export type SubOrganisasiRow = typeof subOrganisasi.$inferSelect;
export type SubOrganisasiInsert = typeof subOrganisasi.$inferInsert;

export type OrganisasiDetail = OrganisasiRow & { subOrganisasi: SubOrganisasiRow[] };

export type OrganisasiUpdateInput = Partial<
	Omit<OrganisasiInsert, 'id' | 'createdAt' | 'updatedAt' | 'createdBy' | 'updatedBy'>
>;

export type OrganisasiUpdateData = OrganisasiUpdateInput & { updatedBy?: string | null };

export type SubOrganisasiCreateInput = Omit<
	SubOrganisasiInsert,
	'id' | 'createdAt' | 'updatedAt' | 'createdBy' | 'updatedBy' | 'organisasiId'
> & { organisasiId?: string };

export type SubOrganisasiUpdateInput = Partial<SubOrganisasiCreateInput>;
