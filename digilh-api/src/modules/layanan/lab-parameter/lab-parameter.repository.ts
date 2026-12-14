import { and, asc, eq, ilike, lt, type SQL, sql } from 'drizzle-orm';

import db, { type DbTransaction } from '@core/lib/db';

import type {
	LabBakuMutuRow,
	LabMetodeParameterRow,
	LabParameterDetail,
	LabParameterQueryFilter,
	LabParameterRow,
	NewLabBakuMutu,
	NewLabMetodeParameter,
	NewLabParameter
} from './lab-parameter.model';
import { labBakuMutu, labMetodeParameter, labParameter } from './lab-parameter.schema';

const buildParameterConditions = (filter?: LabParameterQueryFilter): SQL[] => {
	const conditions: SQL[] = [];

	if (filter?.status !== undefined) {
		conditions.push(eq(labParameter.status, filter.status));
	}
	if (filter?.kelompok) {
		conditions.push(eq(labParameter.kelompok, filter.kelompok));
	}
	if (filter?.search) {
		const pattern = `%${filter.search}%`;
		conditions.push(ilike(labParameter.namaParameter, pattern));
	}

	return conditions;
};

export const findManyParameter = async ({
	client = db,
	filter
}: {
	client?: typeof db | DbTransaction;
	filter?: LabParameterQueryFilter;
}): Promise<LabParameterDetail[]> => {
	const conditions = buildParameterConditions(filter);
	const limit = filter?.limit ?? 10;
	const page = filter?.page ?? 1;
	const offset = (page - 1) * limit;

	return client.query.labParameter.findMany({
		where: conditions.length ? and(...conditions) : undefined,
		orderBy: [asc(labParameter.urutan), asc(labParameter.namaParameter)],
		limit,
		offset,
		with: { metode: true, bakuMutu: true }
	});
};

export const countParameter = async ({
	client = db,
	filter
}: {
	client?: typeof db | DbTransaction;
	filter?: LabParameterQueryFilter;
}): Promise<number> => {
	const conditions = buildParameterConditions(filter);

	const res = await client
		.select({ count: sql<number>`cast(count(*) as int)` })
		.from(labParameter)
		.where(conditions.length ? and(...conditions) : undefined);

	return res[0]?.count ?? 0;
};

export const findParameterById = async ({
	client = db,
	id
}: {
	client?: typeof db | DbTransaction;
	id: string;
}): Promise<LabParameterDetail | undefined> => {
	const row = await client.query.labParameter.findFirst({
		where: eq(labParameter.id, id),
		with: { metode: true, bakuMutu: true }
	});
	return row;
};

export const insertParameter = async ({
	client = db,
	data
}: {
	client?: typeof db | DbTransaction;
	data: NewLabParameter;
}): Promise<LabParameterRow> => {
	const rows = await client.insert(labParameter).values(data).returning();
	return rows[0];
};

export const updateParameter = async (params: {
	id: string;
	data: Partial<NewLabParameter>;
	query?: { lt?: { status?: number } };
	client?: typeof db | DbTransaction;
}): Promise<LabParameterRow | undefined> => {
	const { id, data, client = db, query } = params;
	const conditions = [eq(labParameter.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(labParameter.status, query.lt.status));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	const [result] = await client
		.update(labParameter)
		.set({ ...data, updatedAt: new Date() })
		.where(whereClause)
		.returning();
	return result;
};

export const deleteParameter = async (params: {
	id: string;
	query?: { lt?: { status?: number } };
	client?: typeof db | DbTransaction;
}): Promise<boolean> => {
	const { id, client = db, query } = params;
	const conditions = [eq(labParameter.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(labParameter.status, query.lt.status));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	const result = await client
		.delete(labParameter)
		.where(whereClause)
		.returning({ id: labParameter.id });
	return result.length > 0;
};

// --- Metode Repository ---

export const findMetodeById = async ({
	client = db,
	id,
	query
}: {
	client?: typeof db | DbTransaction;
	id: string;
	query?: { parameterId?: string };
}): Promise<LabMetodeParameterRow | undefined> => {
	const conditions = [eq(labMetodeParameter.id, id)];

	if (query?.parameterId !== undefined) {
		conditions.push(eq(labMetodeParameter.parameterId, query.parameterId));
	}
	const rows = await client
		.select()
		.from(labMetodeParameter)
		.where(conditions.length > 1 ? and(...conditions) : conditions[0])
		.limit(1);
	return rows[0];
};

export const insertMetode = async ({
	client = db,
	data
}: {
	client?: typeof db | DbTransaction;
	data: NewLabMetodeParameter;
}): Promise<LabMetodeParameterRow> => {
	const rows = await client.insert(labMetodeParameter).values(data).returning();
	return rows[0];
};

export const updateMetode = async (params: {
	id: string;
	data: Partial<NewLabMetodeParameter>;
	query?: { lt?: { status?: number }; parameterId?: string };
	client?: typeof db | DbTransaction;
}): Promise<LabMetodeParameterRow | undefined> => {
	const { id, data, client = db, query } = params;
	const conditions = [eq(labMetodeParameter.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(labMetodeParameter.status, query.lt.status));
	}

	if (query?.parameterId !== undefined) {
		conditions.push(eq(labMetodeParameter.parameterId, query.parameterId));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	const [result] = await client
		.update(labMetodeParameter)
		.set({ ...data, updatedAt: new Date() })
		.where(whereClause)
		.returning();
	return result;
};

export const deleteMetode = async (params: {
	id: string;
	query?: { lt?: { status?: number }; parameterId?: string };
	client?: typeof db | DbTransaction;
}): Promise<boolean> => {
	const { id, client = db, query } = params;
	const conditions = [eq(labMetodeParameter.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(labMetodeParameter.status, query.lt.status));
	}

	if (query?.parameterId !== undefined) {
		conditions.push(eq(labMetodeParameter.parameterId, query.parameterId));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	const result = await client
		.delete(labMetodeParameter)
		.where(whereClause)
		.returning({ id: labMetodeParameter.id });
	return result.length > 0;
};

// --- Baku Mutu Repository ---

export const findBakuMutuById = async ({
	client = db,
	id,
	query
}: {
	client?: typeof db | DbTransaction;
	id: string;
	query?: { parameterId?: string };
}): Promise<LabBakuMutuRow | undefined> => {
	const conditions = [eq(labBakuMutu.id, id)];
	if (query?.parameterId !== undefined) {
		conditions.push(eq(labBakuMutu.parameterId, query.parameterId));
	}
	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	const rows = await client.select().from(labBakuMutu).where(whereClause).limit(1);
	return rows[0];
};

export const insertBakuMutu = async ({
	client = db,
	data
}: {
	client?: typeof db | DbTransaction;
	data: NewLabBakuMutu;
}): Promise<LabBakuMutuRow> => {
	const rows = await client.insert(labBakuMutu).values(data).returning();
	return rows[0];
};

export const updateBakuMutu = async (params: {
	id: string;
	data: Partial<NewLabBakuMutu>;
	query?: { lt?: { status?: number }; parameterId?: string };
	client?: typeof db | DbTransaction;
}): Promise<LabBakuMutuRow | undefined> => {
	const { id, data, client = db, query } = params;
	const conditions = [eq(labBakuMutu.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(labBakuMutu.status, query.lt.status));
	}

	if (query?.parameterId !== undefined) {
		conditions.push(eq(labBakuMutu.parameterId, query.parameterId));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	const [result] = await client
		.update(labBakuMutu)
		.set({ ...data, updatedAt: new Date() })
		.where(whereClause)
		.returning();
	return result;
};

export const deleteBakuMutu = async (params: {
	id: string;
	query?: { lt?: { status?: number }; parameterId?: string };
	client?: typeof db | DbTransaction;
}): Promise<boolean> => {
	const { id, client = db, query } = params;
	const conditions = [eq(labBakuMutu.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(labBakuMutu.status, query.lt.status));
	}
	if (query?.parameterId !== undefined) {
		conditions.push(eq(labBakuMutu.parameterId, query.parameterId));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	const result = await client
		.delete(labBakuMutu)
		.where(whereClause)
		.returning({ id: labBakuMutu.id });
	return result.length > 0;
};
