import { and, desc, eq, gte, inArray, isNull, lte, or, type SQL } from 'drizzle-orm';

import db, { type DbTransaction } from '@core/lib/db';

import type { PresensiPengaturanInsert } from './presensi.model';
import { presensiPengaturan } from './presensi.schema';

interface FindOnePresensiPengaturanParams {
	id?: string;
	client?: typeof db | DbTransaction;
	withSkpd?: boolean;
	skpdId?: string;
	status?: number;
	tanggal?: string[];
}

export const findOnePresensiPengaturan = async (params: FindOnePresensiPengaturanParams) => {
	const { id, client = db, withSkpd = true, skpdId, status, tanggal = [] } = params;
	const [start, end] = tanggal.filter(Boolean);
	const conditions: (SQL | undefined)[] = [];
	if (id) conditions.push(eq(presensiPengaturan.id, id));
	if (skpdId) conditions.push(eq(presensiPengaturan.skpdId, skpdId));
	if (start) {
		conditions.push(
			and(
				lte(presensiPengaturan.tanggalMulai, end || start),
				or(isNull(presensiPengaturan.tanggalBerakhir), gte(presensiPengaturan.tanggalBerakhir, start))
			)
		);
	} else if (status !== undefined) {
		conditions.push(eq(presensiPengaturan.status, status));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	return client.query.presensiPengaturan.findFirst({
		where: whereClause,
		with: { skpd: withSkpd ? true : undefined, jadwalHarian: true } as {
			skpd: true;
			jadwalHarian: true;
		},
		orderBy: (t, { desc }) => desc(t.tanggalMulai)
	});
};

export const findOnePresensiPengaturanPegawai = async (id: string) => {
	return db.query.presensiPengaturan.findFirst({
		where: eq(presensiPengaturan.id, id),
		with: { skpd: true, presensiPegawai: { with: { pangkatGolongan: true } } }
	});
};

export const findPresensiPengaturanByIds = async (
	ids: string[],
	client: typeof db | DbTransaction = db
) => {
	if (ids.length === 0) return [];
	return client.select().from(presensiPengaturan).where(inArray(presensiPengaturan.id, ids));
};

export const insertPresensiPengaturan = async (
	data: PresensiPengaturanInsert,
	client: typeof db | DbTransaction = db
) => {
	const [result] = await client.insert(presensiPengaturan).values(data).returning();
	return result;
};

interface UpdatePresensiPengaturanParams {
	id: string;
	data: Partial<PresensiPengaturanInsert>;
	client?: typeof db | DbTransaction;
}

export const updatePresensiPengaturan = async (params: UpdatePresensiPengaturanParams) => {
	const { id, data, client = db } = params;
	const conditions = [eq(presensiPengaturan.id, id)];

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const [result] = await client
		.update(presensiPengaturan)
		.set({ ...data, updatedAt: new Date() })
		.where(whereClause)
		.returning();
	return result;
};

export const deletePresensiPengaturan = async (
	id: string,
	status?: number,
	client: typeof db | DbTransaction = db
) => {
	const conditions = [eq(presensiPengaturan.id, id)];
	if (status !== undefined) {
		conditions.push(eq(presensiPengaturan.status, status));
	}
	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	const [result] = await client.delete(presensiPengaturan).where(whereClause).returning();
	return result;
};

interface FindPresensiPengaturanListParams {
	limit?: number;
	offset?: number;
	skpdId?: string;
	client?: typeof db | DbTransaction;
	withSkpd?: boolean;
	tanggal?: string[];
}

export const findPresensiPengaturanList = async (params: FindPresensiPengaturanListParams) => {
	const { limit, offset, skpdId, client = db, withSkpd = true, tanggal = [] } = params;
	const [start, end] = tanggal.filter(Boolean);
	const conditions: (SQL | undefined)[] = [];
	if (skpdId) conditions.push(eq(presensiPengaturan.skpdId, skpdId));
	if (start) {
		conditions.push(
			and(
				lte(presensiPengaturan.tanggalMulai, end || start),
				or(isNull(presensiPengaturan.tanggalBerakhir), gte(presensiPengaturan.tanggalBerakhir, start))
			)
		);
	}
	const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
	return client.query.presensiPengaturan.findMany({
		where: whereClause,
		limit,
		offset,
		orderBy: desc(presensiPengaturan.createdAt),
		with: { skpd: withSkpd ? true : undefined, jadwalHarian: true } as {
			skpd: true;
			jadwalHarian: true;
		}
	});
};

export const countPresensiPengaturanList = async (
	skpdId?: string,
	client: typeof db | DbTransaction = db
) => {
	const conditions = [];
	if (skpdId) conditions.push(eq(presensiPengaturan.skpdId, skpdId));

	const rows = await client
		.select({
			count: db.$count(presensiPengaturan, conditions.length > 0 ? and(...conditions) : undefined)
		})
		.from(presensiPengaturan)
		.limit(1);
	return rows[0]?.count || 0;
};
