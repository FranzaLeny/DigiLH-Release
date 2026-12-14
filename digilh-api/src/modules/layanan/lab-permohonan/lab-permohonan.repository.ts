import { and, desc, eq, ilike, lt, max, or, type SQL, sql } from 'drizzle-orm';

import db, { type DbTransaction } from '@core/lib/db';

import type {
	LabPermohonanDetail,
	LabPermohonanQueryFilter,
	LabPermohonanRow,
	NewLabPermohonan,
	NewLabPermohonanParameter
} from './lab-permohonan.model';
import { labPermohonan, labPermohonanParameter } from './lab-permohonan.schema';

const buildPermohonanConditions = (filter?: LabPermohonanQueryFilter): SQL[] => {
	const conditions: SQL[] = [];

	if (filter?.status !== undefined) {
		conditions.push(eq(labPermohonan.status, filter.status));
	}
	if (filter?.jenis) {
		conditions.push(eq(labPermohonan.jenis, filter.jenis));
	}

	if (filter?.search) {
		const pattern = `%${filter.search}%`;
		conditions.push(
			or(ilike(labPermohonan.namaPemohon, pattern), ilike(labPermohonan.namaLokasi, pattern))!
		);
	}

	return conditions;
};

export const findManyPermohonan = async ({
	client = db,
	filter
}: {
	client?: typeof db | DbTransaction;
	filter?: LabPermohonanQueryFilter;
}): Promise<LabPermohonanRow[]> => {
	const conditions = buildPermohonanConditions(filter);
	const limit = filter?.limit ?? 10;
	const page = filter?.page ?? 1;
	const offset = (page - 1) * limit;

	return client
		.select()
		.from(labPermohonan)
		.where(conditions.length ? and(...conditions) : undefined)
		.orderBy(desc(labPermohonan.createdAt))
		.limit(limit)
		.offset(offset);
};

export const countPermohonan = async ({
	client = db,
	filter
}: {
	client?: typeof db | DbTransaction;
	filter?: LabPermohonanQueryFilter;
}): Promise<number> => {
	const conditions = buildPermohonanConditions(filter);

	const res = await client
		.select({ count: sql<number>`cast(count(*) as int)` })
		.from(labPermohonan)
		.where(conditions.length ? and(...conditions) : undefined);

	return res[0]?.count ?? 0;
};

export const findPermohonanById = async ({
	client = db,
	id
}: {
	client?: typeof db | DbTransaction;
	id: string;
}): Promise<LabPermohonanDetail | undefined> => {
	const row = await client.query.labPermohonan.findFirst({
		where: eq(labPermohonan.id, id),
		with: { parameter: true, titikPantau: true }
	});
	return row;
};

export const findMaxNomorUrutPermohonanByTahun = async ({
	client = db,
	tahun
}: {
	client?: typeof db | DbTransaction;
	tahun: number;
}): Promise<number> => {
	await client.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${`lab_permohonan_${tahun}`}))`);
	const [row] = await client
		.select({ maxNo: max(labPermohonan.nomorUrut) })
		.from(labPermohonan)
		.where(eq(labPermohonan.tahun, tahun));
	return row?.maxNo ?? 0;
};

export const insertPermohonan = async ({
	client = db,
	data
}: {
	client?: typeof db | DbTransaction;
	data: NewLabPermohonan;
}): Promise<LabPermohonanRow> => {
	const rows = await client.insert(labPermohonan).values(data).returning();
	return rows[0];
};

export const updatePermohonan = async (params: {
	id: string;
	data: Partial<NewLabPermohonan>;
	query?: { lt?: { status?: number } };
	client?: typeof db | DbTransaction;
}): Promise<LabPermohonanRow | undefined> => {
	const { id, data, client = db, query } = params;
	const conditions = [eq(labPermohonan.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(labPermohonan.status, query.lt.status));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	const [result] = await client
		.update(labPermohonan)
		.set({ ...data, updatedAt: new Date() })
		.where(whereClause)
		.returning();
	return result;
};

export const deletePermohonan = async (params: {
	id: string;
	query?: { lt?: { status?: number } };
	client?: typeof db | DbTransaction;
}): Promise<boolean> => {
	const { id, client = db, query } = params;
	const conditions = [eq(labPermohonan.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(labPermohonan.status, query.lt.status));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	const result = await client
		.delete(labPermohonan)
		.where(whereClause)
		.returning({ id: labPermohonan.id });
	return result.length > 0;
};

export const insertPermohonanParameters = async ({
	client = db,
	dataList
}: {
	client?: typeof db | DbTransaction;
	dataList: NewLabPermohonanParameter[];
}): Promise<void> => {
	if (dataList.length === 0) return;
	await client.insert(labPermohonanParameter).values(dataList);
};

export const deletePermohonanParameters = async ({
	client = db,
	permohonanId
}: {
	client?: typeof db | DbTransaction;
	permohonanId: string;
}): Promise<void> => {
	await client
		.delete(labPermohonanParameter)
		.where(eq(labPermohonanParameter.permohonanId, permohonanId));
};
