import {
	and,
	asc,
	desc,
	eq,
	getTableName,
	gte,
	inArray,
	isNull,
	lt,
	lte,
	type SQL,
	sql
} from 'drizzle-orm';
import type { PgColumn, PgTable } from 'drizzle-orm/pg-core';

import { STATUS } from '@core/constants/status';
import db, { type DbTransaction } from '@core/lib/db';
import { suratKlasifikasi } from '@modules/umum/klasifikasi-surat/klasifikasi-surat.schema';
import { jenisNaskah, penomoran } from '@modules/umum/penomoran/penomoran.schema';
import { suratKeluar } from '@modules/umum/surat-keluar/surat-keluar.schema';

import type {
	SuratPengantarAgendaQuery,
	SuratPengantarColumnKey,
	SuratPengantarInsert,
	SuratPengantarItemInsert
} from './surat-pengantar.model';
import { suratPengantar, suratPengantarItem } from './surat-pengantar.schema';

export interface FindManySuratPengantarOptions {
	limit?: number;
	offset?: number;
	search?: string;
	status?: number | number[];
	skpdId?: string | string[];
	penomoranId?: string | string[];
	sifat?: string;
	tahun?: number;
	tanggalMulai?: string;
	tanggalAkhir?: string;
	sort?: string | string[];
}

export interface CountSuratPengantarOptions {
	search?: string;
	status?: number | number[];
	skpdId?: string | string[];
	penomoranId?: string | string[];
	sifat?: string;
	tahun?: number;
	tanggalMulai?: string;
	tanggalAkhir?: string;
}

const qual = (table: PgTable, col: PgColumn) =>
	sql`${sql.identifier(getTableName(table))}.${sql.identifier(col.name)}`;

const jumlahItemExpr = () =>
	sql<number>`(select count(*)::int from ${suratPengantarItem} where ${qual(suratPengantarItem, suratPengantarItem.suratPengantarId)} = ${qual(suratPengantar, suratPengantar.id)})`;

const buildSearchExpr = () =>
	sql`(coalesce(${suratPengantar.perihal}, '') || ' ' || coalesce(${suratPengantar.namaSkpd}, '') || ' ' || coalesce(${suratPengantar.tempatTujuan}, '') || ' ' || coalesce(${suratPengantar.noTemplate}, ''))`;

const buildSuratPengantarConditions = (options?: CountSuratPengantarOptions) => {
	const { search, tahun, status, skpdId, penomoranId, sifat, tanggalMulai, tanggalAkhir } =
		options || {};
	const conditions: SQL[] = [];

	if (search) {
		conditions.push(sql`${buildSearchExpr()} ILIKE ${`%${search}%`}`);
	}
	if (tahun !== undefined) conditions.push(eq(suratPengantar.tahun, tahun));
	if (sifat !== undefined) conditions.push(eq(suratPengantar.sifat, sifat));
	if (tanggalMulai !== undefined) conditions.push(gte(suratPengantar.tanggal, tanggalMulai));
	if (tanggalAkhir !== undefined) conditions.push(lte(suratPengantar.tanggal, tanggalAkhir));
	if (status !== undefined) {
		if (Array.isArray(status)) {
			conditions.push(inArray(suratPengantar.status, status));
		} else {
			conditions.push(eq(suratPengantar.status, status));
		}
	}
	if (skpdId !== undefined) {
		if (Array.isArray(skpdId)) {
			conditions.push(inArray(suratPengantar.skpdId, skpdId));
		} else {
			conditions.push(eq(suratPengantar.skpdId, skpdId));
		}
	}
	if (penomoranId !== undefined) {
		if (Array.isArray(penomoranId)) {
			conditions.push(inArray(suratPengantar.penomoranId, penomoranId));
		} else {
			conditions.push(eq(suratPengantar.penomoranId, penomoranId));
		}
	}

	return conditions;
};

export const findManySuratPengantar = async (params: {
	options: FindManySuratPengantarOptions;
	client?: typeof db | DbTransaction;
}) => {
	const { options, client = db } = params;
	const { limit = 10, offset = 0, search, sort } = options;
	const conditions = buildSuratPengantarConditions(options);
	const orderBy: SQL[] = [];

	if (search) {
		orderBy.push(desc(sql`similarity(${buildSearchExpr()}, ${search})`));
	} else {
		const sortFields = Array.isArray(sort) ? sort : sort ? [sort] : [];
		for (const field of sortFields) {
			const isDesc = field.startsWith('-');
			const fieldName = isDesc ? field.slice(1) : field;
			const column = suratPengantar[fieldName as SuratPengantarColumnKey];
			if (column && 'name' in column) {
				orderBy.push(isDesc ? desc(column) : asc(column));
			}
		}
		if (orderBy.length === 0) {
			orderBy.push(desc(suratPengantar.tanggal), desc(suratPengantar.noUrut), desc(suratPengantar.id));
		}
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	return client
		.select({
			id: suratPengantar.id,
			suratKeluarId: suratPengantar.suratKeluarId,
			skpdId: suratPengantar.skpdId,
			namaSkpd: suratPengantar.namaSkpd,
			penomoranId: suratPengantar.penomoranId,
			tahun: suratPengantar.tahun,
			tanggal: suratPengantar.tanggal,
			noTemplate: suratPengantar.noTemplate,
			noUrut: suratPengantar.noUrut,
			sifat: suratPengantar.sifat,
			tujuan: suratPengantar.tujuan,
			tempatTujuan: suratPengantar.tempatTujuan,
			perihal: suratPengantar.perihal,
			namaTtd: suratPengantar.namaTtd,
			tanggalTerima: suratPengantar.tanggalTerima,
			namaPenerima: suratPengantar.namaPenerima,
			jumlahItem: jumlahItemExpr(),
			status: suratPengantar.status,
			createdBy: suratPengantar.createdBy,
			klasifikasiKode: suratKlasifikasi.kode,
			penomoranTemplate: penomoran.template,
			penomoranKode: penomoran.kode,
			kodeSkpd: penomoran.kodeSkpd
		})
		.from(suratPengantar)
		.leftJoin(suratKlasifikasi, eq(suratPengantar.klasifikasiId, suratKlasifikasi.id))
		.leftJoin(penomoran, eq(suratPengantar.penomoranId, penomoran.id))
		.where(whereClause)
		.limit(limit)
		.offset(offset)
		.orderBy(...orderBy);
};

export const countSuratPengantar = async (params: {
	options?: CountSuratPengantarOptions;
	client?: typeof db | DbTransaction;
}) => {
	const { options, client = db } = params;
	const conditions = buildSuratPengantarConditions(options);
	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	const result = await client
		.select({ count: sql<string>`count(*)` })
		.from(suratPengantar)
		.where(whereClause);
	return Number(result[0].count);
};

export const findSuratPengantarById = async (params: {
	id: string;
	client?: typeof db | DbTransaction;
}) => {
	const { id, client = db } = params;
	return client.query.suratPengantar.findFirst({
		where: eq(suratPengantar.id, id),
		with: {
			items: { orderBy: [asc(suratPengantarItem.nomorUrut), asc(suratPengantarItem.id)] },
			kopSurat: true,
			pegawaiTtd: {
				columns: { id: true, nama: true, nip: true, jabatan: true, kodePangkatGolongan: true }
			},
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
					kodeSkpd: true,
					kategori: true
				},
				with: { jenisNaskah: { columns: { id: true, nama: true, kode: true } } }
			}
		}
	});
};

export const findSuratPengantarByIdForUpdate = async (params: {
	id: string;
	client: DbTransaction;
}) => {
	const { id, client } = params;
	const result = await client
		.select()
		.from(suratPengantar)
		.where(eq(suratPengantar.id, id))
		.for('update');
	return result[0];
};

export const insertSuratPengantar = async (params: {
	data: SuratPengantarInsert;
	client: typeof db | DbTransaction;
}) => {
	const { data, client } = params;
	const result = await client.insert(suratPengantar).values(data).returning();
	return result[0];
};

export const updateSuratPengantar = async (params: {
	id: string;
	data: Partial<SuratPengantarInsert>;
	client: typeof db | DbTransaction;
}) => {
	const { id, data, client } = params;
	const result = await client
		.update(suratPengantar)
		.set({ ...data, updatedAt: new Date() })
		.where(eq(suratPengantar.id, id))
		.returning();
	return result[0];
};

export const deleteSuratPengantar = async (params: {
	id: string;
	query?: { lt?: { status?: number }; onlyUnregistered?: boolean };
	client?: typeof db | DbTransaction;
}) => {
	const { id, query, client = db } = params;
	const conditions = [eq(suratPengantar.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(suratPengantar.status, query.lt.status));
	}
	if (query?.onlyUnregistered) {
		conditions.push(isNull(suratPengantar.suratKeluarId));
	}

	const result = await client
		.delete(suratPengantar)
		.where(and(...conditions))
		.returning();
	return result[0];
};

export const insertManySuratPengantarItems = async (params: {
	data: SuratPengantarItemInsert[];
	client: typeof db | DbTransaction;
}) => {
	const { data, client } = params;
	return client.insert(suratPengantarItem).values(data).returning();
};

export const deleteSuratPengantarItemsByParentId = async (params: {
	suratPengantarId: string;
	client: typeof db | DbTransaction;
}) => {
	const { suratPengantarId, client } = params;
	return client
		.delete(suratPengantarItem)
		.where(eq(suratPengantarItem.suratPengantarId, suratPengantarId));
};

export const findManySuratPengantarAgenda = async (params: {
	options: SuratPengantarAgendaQuery;
	client?: typeof db | DbTransaction;
}) => {
	const { options, client = db } = params;
	const { skpdId, tahun, penomoranId, tanggalMulai, tanggalAkhir } = options;

	const conditions: SQL[] = [
		eq(suratPengantar.skpdId, skpdId),
		eq(suratPengantar.tahun, tahun),
		eq(suratPengantar.status, STATUS.REGISTERED),
		eq(suratKeluar.status, STATUS.REGISTERED)
	];

	if (penomoranId !== undefined) {
		if (Array.isArray(penomoranId)) {
			conditions.push(inArray(suratPengantar.penomoranId, penomoranId));
		} else {
			conditions.push(eq(suratPengantar.penomoranId, penomoranId));
		}
	}
	if (tanggalMulai !== undefined) {
		conditions.push(gte(suratPengantar.tanggal, tanggalMulai));
	}
	if (tanggalAkhir !== undefined) {
		conditions.push(lte(suratPengantar.tanggal, tanggalAkhir));
	}

	return client
		.select({
			id: suratPengantar.id,
			suratKeluarId: suratKeluar.id,
			tanggal: suratKeluar.tanggal,
			noTemplate: suratKeluar.noTemplate,
			noUrut: suratKeluar.noUrut,
			tujuan: suratKeluar.tujuan,
			tempatTujuan: suratPengantar.tempatTujuan,
			perihal: suratKeluar.perihal,
			keterangan: suratKeluar.keterangan,
			sifat: suratKeluar.sifat,
			namaTtd: suratPengantar.namaTtd,
			tanggalTerima: suratPengantar.tanggalTerima,
			namaPenerima: suratPengantar.namaPenerima,
			jumlahItem: jumlahItemExpr(),
			penomoranId: suratKeluar.penomoranId,
			kodeKlasifikasi: suratKlasifikasi.kode,
			namaPenomoran: penomoran.nama,
			penomoranTemplate: penomoran.template,
			penomoranKode: penomoran.kode,
			kodeSkpd: penomoran.kodeSkpd,
			namaJenisNaskah: jenisNaskah.nama
		})
		.from(suratPengantar)
		.innerJoin(suratKeluar, eq(suratPengantar.suratKeluarId, suratKeluar.id))
		.innerJoin(suratKlasifikasi, eq(suratKeluar.klasifikasiId, suratKlasifikasi.id))
		.innerJoin(penomoran, eq(suratKeluar.penomoranId, penomoran.id))
		.leftJoin(jenisNaskah, eq(penomoran.jenisNaskahId, jenisNaskah.id))
		.where(and(...conditions))
		.orderBy(asc(suratKeluar.tanggal), asc(suratKeluar.noUrut), asc(suratPengantar.id));
};
