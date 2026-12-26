import {
	and,
	asc,
	desc,
	eq,
	exists,
	inArray,
	isNull,
	lt,
	ne,
	or,
	type SQL,
	sql
} from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';

import { STATUS } from '@core/constants/status';
import db, { type DbTransaction } from '@core/lib/db';
import { rak } from '@modules/keuangan/rak/rak.schema';
import { spj } from '@modules/keuangan/spj/spj.schema';
import { rkaJadwal } from '@modules/perencanaan/rka-jadwal/rka-jadwal.schema';
import { rkaSubGiat } from '@modules/perencanaan/rka-sub-kegiatan/rka-sub-kegiatan.schema';
import { kopSurat } from '@modules/umum/kop-surat/kop-surat.schema';
import { notaDinasPd } from '@modules/umum/nota-dinas-pd/nota-dinas-pd.schema';
import { pegawai } from '@modules/umum/pegawai/pegawai.schema';
import { penomoran } from '@modules/umum/penomoran/penomoran.schema';
import { perjalananDinas } from '@modules/umum/perjalanan-dinas/perjalanan-dinas.schema';
import { presensiAbsen } from '@modules/umum/presensi/presensi.schema';
import { suratKeluar } from '@modules/umum/surat-keluar/surat-keluar.schema';
import { suratMasuk } from '@modules/umum/surat-masuk/surat-masuk.schema';
import { suratPengantar } from '@modules/umum/surat-pengantar/surat-pengantar.schema';

import type { SkpdColumnKey, SkpdInsert } from './skpd.model';
import { skpd } from './skpd.schema';
import type { SKPD_USED_BY_VALUES } from './skpd.validator';

export type SkpdUsedBy = (typeof SKPD_USED_BY_VALUES)[number];

export interface FindManySkpdOptions {
	limit?: number;
	offset?: number;
	search?: string;
	status?: number | number[];
	isSkpd?: number;
	isSubUnit?: number;
	skpdId?: string;
	isDefault?: number;
	usedBy?: SkpdUsedBy | SkpdUsedBy[];
	usedByMode?: 'any' | 'all';
	sort?: string | string[];
}

export type RelationSchema = 'subSkpd';

export interface CountSkpdOptions {
	search?: string;
	status?: number | number[];
	isSkpd?: number;
	skpdId?: string;
	isSubUnit?: number;
	isDefault?: number;
	usedBy?: SkpdUsedBy | SkpdUsedBy[];
	usedByMode?: 'any' | 'all';
}

const buildUsedByCondition = (
	usedBy: SkpdUsedBy | SkpdUsedBy[],
	usedByMode: 'any' | 'all' = 'any',
	client: typeof db | DbTransaction
): SQL | undefined => {
	const targets = Array.isArray(usedBy) ? usedBy : [usedBy];
	const tableMap = {
		spj: { table: spj, column: spj.skpdId },
		rak: { table: rak, column: rak.skpdId },
		'rka-sub-kegiatan': { table: rkaSubGiat, column: rkaSubGiat.skpdId },
		'surat-keluar': { table: suratKeluar, column: suratKeluar.skpdId },
		'surat-masuk': { table: suratMasuk, column: suratMasuk.skpdId },
		'surat-pengantar': { table: suratPengantar, column: suratPengantar.skpdId },
		'perjalanan-dinas': { table: perjalananDinas, column: perjalananDinas.skpdId },
		'nota-dinas-pd': { table: notaDinasPd, column: notaDinasPd.skpdId },
		penomoran: { table: penomoran, column: penomoran.skpdId },
		pegawai: { table: pegawai, column: pegawai.skpdId },
		presensi: { table: presensiAbsen, column: presensiAbsen.skpdId },
		'kop-surat': { table: kopSurat, column: kopSurat.skpdId }
	} as const;

	const existsConditions = targets.map((key) => {
		if (key === 'kop-surat') {
			return exists(
				client
					.select({ _: sql`1` })
					.from(kopSurat)
					.where(
						and(
							eq(kopSurat.status, STATUS.ACTIVE),
							or(eq(kopSurat.skpdId, skpd.id), and(ne(skpd.isSkpd, 1), eq(kopSurat.skpdId, skpd.skpdId)))
						)
					)
			);
		}
		const { table, column } = tableMap[key];
		return exists(client.select({ _: sql`1` }).from(table).where(eq(column, skpd.id)));
	});

	if (existsConditions.length <= 1) return existsConditions[0];
	return usedByMode === 'all' ? and(...existsConditions) : or(...existsConditions);
};

const buildSkpdFilterConditions = (
	options: CountSkpdOptions | undefined,
	client: typeof db | DbTransaction
) => {
	const conditions: SQL[] = [];
	const searchExpr = sql`coalesce(${skpd.nama}, '') || ' ' || coalesce(${skpd.kode}, '')`;
	if (options?.search) {
		conditions.push(sql`${searchExpr} ILIKE ${`%${options.search}%`}`);
	}
	if (options?.status !== undefined) {
		if (Array.isArray(options.status)) {
			conditions.push(inArray(skpd.status, options.status));
		} else {
			conditions.push(eq(skpd.status, options.status));
		}
	}
	if (options?.isSkpd !== undefined) conditions.push(eq(skpd.isSkpd, options.isSkpd));
	if (options?.isSubUnit !== undefined) conditions.push(eq(skpd.isSubUnit, options.isSubUnit));
	if (options?.skpdId !== undefined) conditions.push(eq(skpd.skpdId, options.skpdId));
	if (options?.isDefault !== undefined) conditions.push(eq(skpd.isDefault, options.isDefault));
	if (options?.usedBy !== undefined) {
		const usedByCondition = buildUsedByCondition(options.usedBy, options.usedByMode, client);
		if (usedByCondition) conditions.push(usedByCondition);
	}
	return conditions;
};

interface FindManySkpdParams {
	options: FindManySkpdOptions;
	client?: typeof db | DbTransaction;
}

export const findManySkpd = async (params: FindManySkpdParams) => {
	const { options, client = db } = params;
	const { limit = 10, offset = 0, search, sort } = options;
	const orderBy: SQL[] = [];
	const conditions = buildSkpdFilterConditions(options, client);
	const searchExpr = sql`coalesce(${skpd.nama}, '') || ' ' || coalesce(${skpd.kode}, '')`;
	if (search) {
		orderBy.push(desc(sql`similarity(${searchExpr}, ${search})`));
	} else {
		const sortFields = Array.isArray(sort) ? sort : sort ? [sort] : [];
		for (const field of sortFields) {
			const isDesc = field.startsWith('-');
			const fieldName = isDesc ? field.slice(1) : field;
			const column = skpd[fieldName as SkpdColumnKey];
			if (column && 'name' in column) {
				orderBy.push(isDesc ? desc(column) : asc(column));
			}
		}
		if (orderBy.length === 0) {
			orderBy.push(desc(skpd.isDefault), desc(skpd.id));
		}
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	const parent = alias(skpd, 'parent');
	return client
		.select({
			id: skpd.id,
			kode: skpd.kode,
			nama: skpd.nama,
			skpdId: skpd.skpdId,
			singkatan: skpd.singkatan,
			isSkpd: skpd.isSkpd,
			isSubUnit: skpd.isSubUnit,
			status: skpd.status,
			isDefault: skpd.isDefault,
			createdBy: skpd.createdBy,
			skpd: {
				id: parent.id,
				kode: parent.kode,
				nama: parent.nama,
				createdBy: parent.createdBy,
				status: parent.status,
				skpdId: parent.skpdId,
				singkatan: parent.singkatan,
				isSkpd: parent.isSkpd,
				isSubUnit: parent.isSubUnit,
				isDefault: parent.isDefault
			}
		})
		.from(skpd)
		.leftJoin(parent, eq(skpd.skpdId, parent.id))
		.where(whereClause)
		.limit(limit)
		.offset(offset)
		.orderBy(...orderBy);
};

interface FindSkpdByIdParams {
	id: string;
	relations?: RelationSchema | RelationSchema[];
	client?: typeof db | DbTransaction;
}

export const findSkpdById = async (params: FindSkpdByIdParams) => {
	const { id, relations, client = db } = params;
	const withSubSkpd = Array.isArray(relations)
		? relations.includes('subSkpd')
		: relations === 'subSkpd';

	const result = await client.query.skpd.findFirst({
		where: eq(skpd.id, id),
		with: {
			createdByUser: { columns: { name: true, username: true } },
			updatedByUser: { columns: { name: true, username: true } },
			skpd: {
				columns: {
					id: true,
					kode: true,
					nama: true,
					createdBy: true,
					status: true,
					skpdId: true,
					singkatan: true,
					isDefault: true
				}
			},
			subSkpd: withSubSkpd
				? {
						columns: {
							id: true,
							kode: true,
							nama: true,
							createdBy: true,
							status: true,
							skpdId: true,
							singkatan: true,
							isDefault: true
						}
					}
				: undefined
		}
	});
	return result;
};

interface FindDefaultSkpdParams {
	client?: typeof db | DbTransaction;
}

export const findDefaultSkpd = async (
	params?: FindDefaultSkpdParams | (typeof db | DbTransaction)
) => {
	const client =
		params && 'select' in params ? params : ((params as FindDefaultSkpdParams)?.client ?? db);
	const result = await client.query.skpd.findFirst({
		where: eq(skpd.isDefault, 1),
		with: {
			skpd: {
				columns: {
					id: true,
					kode: true,
					nama: true,
					createdBy: true,
					status: true,
					skpdId: true,
					singkatan: true,
					isDefault: true
				}
			}
		}
	});
	return result;
};

interface InsertSkpdParams {
	data: SkpdInsert;
	client?: typeof db | DbTransaction;
}

export const insertSkpd = async (params: InsertSkpdParams) => {
	const { data, client = db } = params;
	const result = await client.insert(skpd).values(data).returning();
	return result[0];
};

interface CountSkpdParams {
	options?: CountSkpdOptions;
	client?: typeof db | DbTransaction;
}

export const countSkpd = async (params: CountSkpdParams) => {
	const { options, client = db } = params;
	const conditions = buildSkpdFilterConditions(options, client);
	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	const result = await client.select({ count: sql<string>`count(*)` }).from(skpd).where(whereClause);
	return Number(result[0].count);
};

interface UpdateSkpdParams {
	id: string;
	data: Partial<SkpdInsert>;
	client?: typeof db | DbTransaction;
	query?: { lt?: { status?: number } };
}

export const updateSkpd = async (params: UpdateSkpdParams) => {
	const { id, data, client = db, query } = params;
	const conditions = [eq(skpd.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(skpd.status, query.lt.status));
	}
	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client
		.update(skpd)
		.set({ ...data, updatedAt: new Date() })
		.where(whereClause)
		.returning();
	return result[0];
};

interface DeleteSkpdParams {
	id: string;
	client?: typeof db | DbTransaction;
	query?: { lt?: { status?: number } };
}

export const deleteSkpd = async (params: DeleteSkpdParams) => {
	const { id, client = db, query } = params;
	const conditions = [eq(skpd.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(skpd.status, query.lt.status));
	}
	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client.delete(skpd).where(whereClause).returning();
	return result[0];
};

interface UnsetSkpdDefaultParams {
	client?: typeof db | DbTransaction;
}

export const findSkpdPrerequisites = async (params: {
	id: string;
	tahun: number;
	client?: typeof db | DbTransaction;
}) => {
	const { id, tahun, client = db } = params;
	const penomoranSkpdScope = or(
		eq(penomoran.skpdId, skpd.id),
		and(ne(skpd.isSkpd, 1), eq(penomoran.skpdId, skpd.skpdId))
	);

	const rows = await client
		.select({
			skpdId: skpd.id,
			hasKopSurat: exists(
				client
					.select({ _: sql`1` })
					.from(kopSurat)
					.where(
						and(
							eq(kopSurat.status, STATUS.ACTIVE),
							or(
								isNull(kopSurat.skpdId),
								eq(kopSurat.skpdId, skpd.id),
								and(ne(skpd.isSkpd, 1), eq(kopSurat.skpdId, skpd.skpdId))
							)
						)
					)
			),
			hasPegawai: exists(
				client
					.select({ _: sql`1` })
					.from(pegawai)
					.where(and(eq(pegawai.status, STATUS.ACTIVE), eq(pegawai.skpdId, skpd.id)))
			),
			hasSubKegiatan: exists(
				client
					.select({ _: sql`1` })
					.from(rkaSubGiat)
					.innerJoin(rkaJadwal, eq(rkaSubGiat.jadwalId, rkaJadwal.id))
					.where(
						and(
							eq(rkaJadwal.tahun, tahun),
							or(eq(rkaSubGiat.skpdId, skpd.id), eq(rkaSubGiat.subSkpdId, skpd.id))
						)
					)
			),
			hasPenomoranSt: exists(
				client
					.select({ _: sql`1` })
					.from(penomoran)
					.where(
						and(
							eq(penomoran.status, STATUS.ACTIVE),
							eq(penomoran.tahun, tahun),
							eq(penomoran.kategori, 'SPT'),
							penomoranSkpdScope
						)
					)
			),
			hasPenomoranSpd: exists(
				client
					.select({ _: sql`1` })
					.from(penomoran)
					.where(
						and(
							eq(penomoran.status, STATUS.ACTIVE),
							eq(penomoran.tahun, tahun),
							eq(penomoran.kategori, 'SPD'),
							penomoranSkpdScope
						)
					)
			),
			hasPenomoranSk: exists(
				client
					.select({ _: sql`1` })
					.from(penomoran)
					.where(
						and(
							eq(penomoran.status, STATUS.ACTIVE),
							eq(penomoran.tahun, tahun),
							eq(penomoran.kategori, 'SURAT-KELUAR'),
							penomoranSkpdScope
						)
					)
			)
		})
		.from(skpd)
		.where(eq(skpd.id, id))
		.limit(1);

	const row = rows[0];
	if (!row) return undefined;
	return { ...row, tahun };
};

export const updateSkpdResetDefault = async (params: UnsetSkpdDefaultParams) => {
	const { client = db } = params;
	return client
		.update(skpd)
		.set({ isDefault: 0, updatedAt: new Date() })
		.where(eq(skpd.isDefault, 1));
};
