import { and, asc, desc, eq, getTableName, inArray, lt, ne, type SQL, sql } from 'drizzle-orm';
import type { PgColumn, PgTable } from 'drizzle-orm/pg-core';

import { STATUS } from '@core/constants/status';
import type { KATEGORI_SURAT_KELUAR } from '@core/constants/surat';
import db, { type DbTransaction } from '@core/lib/db';
import { suratKlasifikasi } from '@modules/umum/klasifikasi-surat/klasifikasi-surat.schema';
import { notaDinasPd } from '@modules/umum/nota-dinas-pd/nota-dinas-pd.schema';
import { jenisNaskah, penomoran } from '@modules/umum/penomoran/penomoran.schema';
import { suratPengantar } from '@modules/umum/surat-pengantar/surat-pengantar.schema';

import type { SuratKeluarColumnKey, SuratKeluarInsert } from './surat-keluar.model';
import { suratKeluar } from './surat-keluar.schema';

const qual = (table: PgTable, col: PgColumn) =>
	sql`${sql.identifier(getTableName(table))}.${sql.identifier(col.name)}`;

export interface FindManySuratKeluarOptions {
	limit?: number;
	offset?: number;
	search?: string;
	status?: number | number[];
	skpdId?: string | string[];
	sort?: string | string[];
	tahun?: number;
	penomoranId?: string | string[];
	kategori?: (typeof KATEGORI_SURAT_KELUAR)[number] | (typeof KATEGORI_SURAT_KELUAR)[number][];
}

export interface CountSuratKeluarOptions {
	search?: string;
	status?: number | number[];
	skpdId?: string | string[];
	tahun?: number;
	penomoranId?: string | string[];
	kategori?: (typeof KATEGORI_SURAT_KELUAR)[number] | (typeof KATEGORI_SURAT_KELUAR)[number][];
}

interface FindManySuratKeluarParams {
	options: FindManySuratKeluarOptions;
	client?: typeof db | DbTransaction;
}

const buildSuratKeluarConditions = (options?: CountSuratKeluarOptions) => {
	const { search, tahun, status, skpdId, penomoranId, kategori } = options || {};
	const conditions: SQL[] = [];

	if (search) {
		const searchExpr = sql`(coalesce(${suratKeluar.perihal}, '') || ' ' || coalesce(${suratKeluar.namaSkpd}, ''))`;
		conditions.push(sql`${searchExpr} ILIKE ${`%${search}%`}`);
	}
	if (tahun !== undefined) conditions.push(eq(suratKeluar.tahun, tahun));
	if (status !== undefined) {
		if (Array.isArray(status)) {
			conditions.push(inArray(suratKeluar.status, status));
		} else {
			conditions.push(eq(suratKeluar.status, status));
		}
	}
	if (skpdId !== undefined) {
		if (Array.isArray(skpdId)) {
			conditions.push(inArray(suratKeluar.skpdId, skpdId));
		} else {
			conditions.push(eq(suratKeluar.skpdId, skpdId));
		}
	}
	if (penomoranId !== undefined) {
		if (Array.isArray(penomoranId)) {
			conditions.push(inArray(suratKeluar.penomoranId, penomoranId));
		} else {
			conditions.push(eq(suratKeluar.penomoranId, penomoranId));
		}
	}
	if (kategori !== undefined) {
		if (Array.isArray(kategori)) {
			conditions.push(inArray(suratKeluar.kategori, kategori));
		} else {
			conditions.push(eq(suratKeluar.kategori, kategori));
		}
	}

	return conditions;
};

export const findManySuratKeluar = async (params: FindManySuratKeluarParams) => {
	const { options, client = db } = params;
	const { limit = 10, offset = 0, search, sort } = options;
	const conditions = buildSuratKeluarConditions(options);
	const orderBy: SQL[] = [];
	const searchExpr = sql`(coalesce(${suratKeluar.perihal}, '') || ' ' || coalesce(${suratKeluar.namaSkpd}, ''))`;

	if (search) {
		orderBy.push(desc(sql`similarity(${searchExpr}, ${search})`));
	} else {
		const sortFields = Array.isArray(sort) ? sort : sort ? [sort] : [];
		for (const field of sortFields) {
			const isDesc = field.startsWith('-');
			const fieldName = isDesc ? field.slice(1) : field;
			const column = suratKeluar[fieldName as SuratKeluarColumnKey];
			if (column && 'name' in column) {
				orderBy.push(isDesc ? desc(column) : asc(column));
			}
		}
		if (orderBy.length === 0) {
			orderBy.push(desc(suratKeluar.id));
		}
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	return client
		.select({
			namaSkpd: suratKeluar.namaSkpd,
			tanggal: suratKeluar.tanggal,
			noTemplate: suratKeluar.noTemplate,
			tujuan: suratKeluar.tujuan,
			perihal: suratKeluar.perihal,
			isiRingkas: suratKeluar.isiRingkas,
			kategori: suratKeluar.kategori,
			sifat: suratKeluar.sifat,
			id: suratKeluar.id,
			noUrut: suratKeluar.noUrut,
			penomoranId: suratKeluar.penomoranId,
			status: suratKeluar.status,
			createdBy: suratKeluar.createdBy,
			klasifikasiKode: suratKlasifikasi.kode,
			penomoranTemplate: penomoran.template,
			penomoranKode: penomoran.kode,
			kodeSkpd: penomoran.kodeSkpd,
			suratPengantarId: suratPengantar.id,
			notaDinasPdId: notaDinasPd.id
		})
		.from(suratKeluar)
		.leftJoin(suratKlasifikasi, eq(suratKeluar.klasifikasiId, suratKlasifikasi.id))
		.leftJoin(penomoran, eq(suratKeluar.penomoranId, penomoran.id))
		.leftJoin(suratPengantar, eq(suratPengantar.suratKeluarId, suratKeluar.id))
		.leftJoin(notaDinasPd, eq(notaDinasPd.suratKeluarId, suratKeluar.id))
		.where(whereClause)
		.limit(limit)
		.offset(offset)
		.orderBy(...orderBy);
};

interface FindSuratKeluarByIdParams {
	id: string;
	client?: typeof db | DbTransaction;
}

export const findSuratKeluarById = async (params: FindSuratKeluarByIdParams) => {
	const { id, client = db } = params;
	return client.query.suratKeluar.findFirst({
		where: eq(suratKeluar.id, id),
		with: {
			createdByUser: { columns: { name: true, username: true } },
			updatedByUser: { columns: { name: true, username: true } },
			suratPengantar: {
				columns: {
					id: true,
					tempatTujuan: true,
					namaTtd: true,
					tanggalTerima: true,
					namaPenerima: true
				}
			},
			notaDinasPd: { columns: { id: true, namaKegiatan: true, namaTtd: true, tanggal: true } },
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
			klasifikasi: { columns: { id: true, kode: true, nama: true } },
			penomoran: {
				columns: {
					id: true,
					status: true,
					nama: true,
					updatedBy: true,
					deskripsi: true,
					jenisNaskahId: true,
					nomorUrut: true,
					keterangan: true,
					skpdId: true,
					kode: true,
					template: true,
					kodeSkpd: true
				},
				with: { jenisNaskah: { columns: { id: true, nama: true, kode: true } } }
			}
		}
	});
};

interface CountSuratKeluarParams {
	options?: CountSuratKeluarOptions;
	client?: typeof db | DbTransaction;
}

export const countSuratKeluar = async (params: CountSuratKeluarParams) => {
	const { options, client = db } = params;
	const conditions = buildSuratKeluarConditions(options);
	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	const result = await client
		.select({ count: sql<string>`count(*)` })
		.from(suratKeluar)
		.where(whereClause);
	return Number(result[0].count);
};

interface InsertSuratKeluarParams {
	data: SuratKeluarInsert;
	client?: typeof db | DbTransaction;
}

export const insertSuratKeluar = async (params: InsertSuratKeluarParams) => {
	const { data, client = db } = params;
	const result = await client.insert(suratKeluar).values(data).returning();
	return result[0];
};

interface UpdateSuratKeluarParams {
	id: string;
	data: Partial<SuratKeluarInsert>;
	client?: typeof db | DbTransaction;
	query?: { lt?: { status?: number } };
}

const notLinkedToSuratPengantar = () =>
	sql`NOT EXISTS (SELECT 1 FROM ${suratPengantar} WHERE ${qual(suratPengantar, suratPengantar.suratKeluarId)} = ${qual(suratKeluar, suratKeluar.id)})`;

const notLinkedToNotaDinasPd = () =>
	sql`NOT EXISTS (SELECT 1 FROM ${notaDinasPd} WHERE ${qual(notaDinasPd, notaDinasPd.suratKeluarId)} = ${qual(suratKeluar, suratKeluar.id)})`;

export const updateSuratKeluar = async (params: UpdateSuratKeluarParams) => {
	const { id, data, client = db, query } = params;
	const conditions = [eq(suratKeluar.id, id), notLinkedToSuratPengantar(), notLinkedToNotaDinasPd()];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(suratKeluar.status, query.lt.status));
	}

	const whereClause = and(...conditions);

	const result = await client
		.update(suratKeluar)
		.set({ ...data, updatedAt: new Date() })
		.where(whereClause)
		.returning();
	return result[0];
};

interface FindSuratKeluarByIdForUpdateParams {
	id: string;
	client: DbTransaction;
}

export const findSuratKeluarByIdForUpdate = async (params: FindSuratKeluarByIdForUpdateParams) => {
	const { id, client } = params;
	const result = await client.select().from(suratKeluar).where(eq(suratKeluar.id, id)).for('update');
	return result[0];
};

interface DeleteSuratKeluarParams {
	id: string;
	client?: typeof db | DbTransaction;
	query?: { lt?: { status?: number } };
}

export const deleteSuratKeluar = async (params: DeleteSuratKeluarParams) => {
	const { id, client = db, query } = params;
	const conditions = [eq(suratKeluar.id, id), notLinkedToSuratPengantar(), notLinkedToNotaDinasPd()];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(suratKeluar.status, query.lt.status));
	}

	const whereClause = and(...conditions);

	const result = await client.delete(suratKeluar).where(whereClause).returning();
	return result[0];
};

export const findLatestSuratKeluarByPenomoran = async (params: {
	penomoranId: string;
	client?: typeof db | DbTransaction;
}) => {
	const { penomoranId, client = db } = params;
	const result = await client
		.select()
		.from(suratKeluar)
		.where(and(eq(suratKeluar.penomoranId, penomoranId), ne(suratKeluar.noUrut, 0)))
		.orderBy(desc(suratKeluar.noUrut))
		.limit(1);
	return result[0];
};

export interface FindManySuratKeluarAgendaOptions {
	skpdId: string;
	tahun: number;
	penomoranId?: string | string[];
	kategori?: (typeof KATEGORI_SURAT_KELUAR)[number];
}

interface FindManySuratKeluarAgendaParams {
	options: FindManySuratKeluarAgendaOptions;
	client?: typeof db | DbTransaction;
}

export const findManySuratKeluarAgenda = async (params: FindManySuratKeluarAgendaParams) => {
	const { options, client = db } = params;
	const { skpdId, tahun, penomoranId, kategori } = options;

	const conditions: SQL[] = [
		eq(suratKeluar.skpdId, skpdId),
		eq(suratKeluar.tahun, tahun),
		eq(suratKeluar.status, STATUS.REGISTERED)
	];

	if (kategori !== undefined) {
		conditions.push(eq(suratKeluar.kategori, kategori));
	}

	if (penomoranId !== undefined) {
		if (Array.isArray(penomoranId)) {
			conditions.push(inArray(suratKeluar.penomoranId, penomoranId));
		} else {
			conditions.push(eq(suratKeluar.penomoranId, penomoranId));
		}
	}

	return client
		.select({
			id: suratKeluar.id,
			tanggal: suratKeluar.tanggal,
			noTemplate: suratKeluar.noTemplate,
			noUrut: suratKeluar.noUrut,
			sifat: suratKeluar.sifat,
			tujuan: suratKeluar.tujuan,
			perihal: suratKeluar.perihal,
			keterangan: suratKeluar.keterangan,
			penomoranId: suratKeluar.penomoranId,
			kodeKlasifikasi: suratKlasifikasi.kode,
			namaPenomoran: penomoran.nama,
			penomoranTemplate: penomoran.template,
			penomoranKode: penomoran.kode,
			kodeSkpd: penomoran.kodeSkpd,
			namaJenisNaskah: jenisNaskah.nama
		})
		.from(suratKeluar)
		.innerJoin(suratKlasifikasi, eq(suratKeluar.klasifikasiId, suratKlasifikasi.id))
		.innerJoin(penomoran, eq(suratKeluar.penomoranId, penomoran.id))
		.leftJoin(jenisNaskah, eq(penomoran.jenisNaskahId, jenisNaskah.id))
		.where(and(...conditions))
		.orderBy(asc(suratKeluar.tanggal), asc(suratKeluar.noUrut), asc(suratKeluar.id));
};
