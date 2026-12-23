import { asc, eq, sql } from 'drizzle-orm';

import db, { type DbTransaction } from '@core/lib/db';

import type {
	OrganisasiDetail,
	OrganisasiInsert,
	OrganisasiRow,
	OrganisasiUpdateData,
	SubOrganisasiInsert,
	SubOrganisasiRow
} from './organisasi.model';
import { organisasi, subOrganisasi } from './organisasi.schema';

export const acquireOrganisasiSingletonLock = async (params?: {
	client?: typeof db | DbTransaction;
}): Promise<void> => {
	const { client = db } = params || {};
	await client.execute(sql`SELECT pg_advisory_xact_lock(hashtext('sistem_organisasi_singleton'))`);
};

export const findFirstOrganisasi = async (params?: {
	client?: typeof db | DbTransaction;
}): Promise<OrganisasiDetail | undefined> => {
	const { client = db } = params || {};
	const result = await client.query.organisasi.findFirst({
		orderBy: [asc(organisasi.createdAt), asc(organisasi.id)],
		with: { subOrganisasi: { orderBy: [asc(subOrganisasi.urutan), asc(subOrganisasi.nama)] } }
	});
	return result as OrganisasiDetail | undefined;
};

export const insertOrganisasi = async (params: {
	data: OrganisasiInsert;
	client?: typeof db | DbTransaction;
}): Promise<OrganisasiRow | undefined> => {
	const { data, client = db } = params;
	const [result] = await client.insert(organisasi).values(data).onConflictDoNothing().returning();
	return result;
};

export const updateOrganisasi = async (params: {
	id: string;
	data: OrganisasiUpdateData;
	client?: typeof db | DbTransaction;
}): Promise<OrganisasiRow | undefined> => {
	const { id, data, client = db } = params;
	const [result] = await client
		.update(organisasi)
		.set(data)
		.where(eq(organisasi.id, id))
		.returning();
	return result;
};

export const findSubOrganisasiList = async (params?: {
	client?: typeof db | DbTransaction;
}): Promise<SubOrganisasiRow[]> => {
	const { client = db } = params || {};
	return await client
		.select()
		.from(subOrganisasi)
		.orderBy(asc(subOrganisasi.urutan), asc(subOrganisasi.nama));
};

export const findSubOrganisasiById = async (params: {
	id: string;
	client?: typeof db | DbTransaction;
}): Promise<SubOrganisasiRow | undefined> => {
	const { id, client = db } = params;
	const [result] = await client
		.select()
		.from(subOrganisasi)
		.where(eq(subOrganisasi.id, id))
		.limit(1);
	return result;
};

export const insertSubOrganisasi = async (params: {
	data: SubOrganisasiInsert;
	client?: typeof db | DbTransaction;
}): Promise<SubOrganisasiRow> => {
	const { data, client = db } = params;
	const [result] = await client.insert(subOrganisasi).values(data).returning();
	return result;
};

export const updateSubOrganisasi = async (params: {
	id: string;
	data: Partial<SubOrganisasiInsert>;
	client?: typeof db | DbTransaction;
}): Promise<SubOrganisasiRow | undefined> => {
	const { id, data, client = db } = params;
	const [result] = await client
		.update(subOrganisasi)
		.set(data)
		.where(eq(subOrganisasi.id, id))
		.returning();
	return result;
};

export const deleteSubOrganisasi = async (params: {
	id: string;
	client?: typeof db | DbTransaction;
}): Promise<boolean> => {
	const { id, client = db } = params;
	const result = await client
		.delete(subOrganisasi)
		.where(eq(subOrganisasi.id, id))
		.returning({ id: subOrganisasi.id });
	return result.length > 0;
};
