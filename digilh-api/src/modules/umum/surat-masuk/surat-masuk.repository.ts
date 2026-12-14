import { and, asc, desc, eq, gte, inArray, lt, lte, type SQL, sql } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import db, { type DbTransaction } from '@core/lib/db';
import { penomoran } from '@modules/umum/penomoran/penomoran.schema';

import type {
	SuratMasukAgendaQuery,
	SuratMasukColumnKey,
	SuratMasukInsert
} from './surat-masuk.model';
import { suratMasuk } from './surat-masuk.schema';

export interface FindManySuratMasukOptions {
	limit?: number;
	offset?: number;
	search?: string;
	status?: number | number[];
	skpdId?: string | string[];
	penomoranId?: string | string[];
	pegawaiId?: string;
	sifat?: string;
	tahun?: number;
	tanggalMulai?: string;
	tanggalAkhir?: string;
	sort?: string | string[];
}

export interface CountSuratMasukOptions {
	search?: string;
	status?: number | number[];
	skpdId?: string | string[];
	penomoranId?: string | string[];
	pegawaiId?: string;
	sifat?: string;
	tahun?: number;
	tanggalMulai?: string;
	tanggalAkhir?: string;
}

const buildSuratMasukConditions = (options?: CountSuratMasukOptions) => {
	const {
		search,
		tahun,
		status,
		skpdId,
		penomoranId,
		pegawaiId,
		sifat,
		tanggalMulai,
		tanggalAkhir
	} = options || {};
	const conditions: SQL[] = [];

	if (search) {
		const searchExpr = sql`(coalesce(${suratMasuk.noSurat}, '') || ' ' || coalesce(${suratMasuk.pengirim}, '') || ' ' || coalesce(${suratMasuk.perihal}, ''))`;
		conditions.push(sql`${searchExpr} ILIKE ${`%${search}%`}`);
	}
	if (tahun !== undefined) conditions.push(eq(suratMasuk.tahun, tahun));
	if (pegawaiId !== undefined) conditions.push(eq(suratMasuk.pegawaiId, pegawaiId));
	if (sifat !== undefined) conditions.push(eq(suratMasuk.sifat, sifat));
	if (tanggalMulai !== undefined) conditions.push(gte(suratMasuk.tanggalTerima, tanggalMulai));
	if (tanggalAkhir !== undefined) conditions.push(lte(suratMasuk.tanggalTerima, tanggalAkhir));
	if (status !== undefined) {
		if (Array.isArray(status)) {
			conditions.push(inArray(suratMasuk.status, status));
		} else {
			conditions.push(eq(suratMasuk.status, status));
		}
	}
	if (skpdId !== undefined) {
		if (Array.isArray(skpdId)) {
			conditions.push(inArray(suratMasuk.skpdId, skpdId));
		} else {
			conditions.push(eq(suratMasuk.skpdId, skpdId));
		}
	}
	if (penomoranId !== undefined) {
		if (Array.isArray(penomoranId)) {
			conditions.push(inArray(suratMasuk.penomoranId, penomoranId));
		} else {
			conditions.push(eq(suratMasuk.penomoranId, penomoranId));
		}
	}

	return conditions;
};

export const findManySuratMasuk = async (params: {
	options: FindManySuratMasukOptions;
	client?: typeof db | DbTransaction;
}) => {
	const { options, client = db } = params;
	const { limit = 10, offset = 0, search, sort } = options;
	const conditions = buildSuratMasukConditions(options);
	const orderBy: SQL[] = [];
	const searchExpr = sql`(coalesce(${suratMasuk.noSurat}, '') || ' ' || coalesce(${suratMasuk.pengirim}, '') || ' ' || coalesce(${suratMasuk.perihal}, ''))`;

	if (search) {
		orderBy.push(desc(sql`similarity(${searchExpr}, ${search})`));
	} else {
		const sortFields = Array.isArray(sort) ? sort : sort ? [sort] : [];
		for (const field of sortFields) {
			const isDesc = field.startsWith('-');
			const fieldName = isDesc ? field.slice(1) : field;
			const column = suratMasuk[fieldName as SuratMasukColumnKey];
			if (column && 'name' in column) {
				orderBy.push(isDesc ? desc(column) : asc(column));
			}
		}
		if (orderBy.length === 0) {
			orderBy.push(desc(suratMasuk.tanggalTerima), desc(suratMasuk.noUrut), desc(suratMasuk.id));
		}
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	return client
		.select({
			id: suratMasuk.id,
			skpdId: suratMasuk.skpdId,
			namaSkpd: suratMasuk.namaSkpd,
			penomoranId: suratMasuk.penomoranId,
			tahun: suratMasuk.tahun,
			noUrut: suratMasuk.noUrut,
			noBerkas: suratMasuk.noBerkas,
			pengirim: suratMasuk.pengirim,
			tanggalSurat: suratMasuk.tanggalSurat,
			noSurat: suratMasuk.noSurat,
			perihal: suratMasuk.perihal,
			sifat: suratMasuk.sifat,
			tanggalTerima: suratMasuk.tanggalTerima,
			pegawaiId: suratMasuk.pegawaiId,
			namaPenerima: suratMasuk.namaPenerima,
			nipPenerima: suratMasuk.nipPenerima,
			pangkatPenerima: suratMasuk.pangkatPenerima,
			status: suratMasuk.status,
			createdBy: suratMasuk.createdBy
		})
		.from(suratMasuk)
		.where(whereClause)
		.limit(limit)
		.offset(offset)
		.orderBy(...orderBy);
};

export const countSuratMasuk = async (params: {
	options?: CountSuratMasukOptions;
	client?: typeof db | DbTransaction;
}) => {
	const { options, client = db } = params;
	const conditions = buildSuratMasukConditions(options);
	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	const result = await client
		.select({ count: sql<string>`count(*)` })
		.from(suratMasuk)
		.where(whereClause);
	return Number(result[0].count);
};

export const findSuratMasukById = async (params: {
	id: string;
	client?: typeof db | DbTransaction;
}) => {
	const { id, client = db } = params;
	return client.query.suratMasuk.findFirst({
		where: eq(suratMasuk.id, id),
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
			pegawai: {
				columns: { id: true, nama: true, nip: true, jabatan: true, kodePangkatGolongan: true }
			},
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

export const findSuratMasukByIdForUpdate = async (params: {
	id: string;
	client: DbTransaction;
}) => {
	const { id, client } = params;
	const result = await client.select().from(suratMasuk).where(eq(suratMasuk.id, id)).for('update');
	return result[0];
};

export const findLatestLockedSuratMasukByPenomoran = async (params: {
	penomoranId: string;
	client?: typeof db | DbTransaction;
}) => {
	const { penomoranId, client = db } = params;
	const result = await client
		.select()
		.from(suratMasuk)
		.where(and(eq(suratMasuk.penomoranId, penomoranId), eq(suratMasuk.status, STATUS.LOCKED)))
		.orderBy(desc(suratMasuk.noUrut))
		.limit(1);
	return result[0];
};

export const insertSuratMasuk = async (params: {
	data: SuratMasukInsert;
	client?: typeof db | DbTransaction;
}) => {
	const { data, client = db } = params;
	const result = await client.insert(suratMasuk).values(data).returning();
	return result[0];
};

export const updateSuratMasuk = async (params: {
	id: string;
	data: Partial<SuratMasukInsert>;
	client?: typeof db | DbTransaction;
	query?: { lt?: { status?: number } };
}) => {
	const { id, data, client = db, query } = params;
	const conditions = [eq(suratMasuk.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(suratMasuk.status, query.lt.status));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client
		.update(suratMasuk)
		.set({ ...data, updatedAt: new Date() })
		.where(whereClause)
		.returning();
	return result[0];
};

export const deleteSuratMasuk = async (params: {
	id: string;
	client?: typeof db | DbTransaction;
	query?: { lt?: { status?: number } };
}) => {
	const { id, client = db, query } = params;
	const conditions = [eq(suratMasuk.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(suratMasuk.status, query.lt.status));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client.delete(suratMasuk).where(whereClause).returning();
	return result[0];
};

export const findManySuratMasukAgenda = async (params: {
	options: SuratMasukAgendaQuery;
	client?: typeof db | DbTransaction;
}) => {
	const { options, client = db } = params;
	const { skpdId, tahun, penomoranId, tanggalMulai, tanggalAkhir } = options;

	const conditions: SQL[] = [
		eq(suratMasuk.skpdId, skpdId),
		eq(suratMasuk.tahun, tahun),
		eq(suratMasuk.status, STATUS.LOCKED)
	];

	if (penomoranId !== undefined) {
		if (Array.isArray(penomoranId)) {
			conditions.push(inArray(suratMasuk.penomoranId, penomoranId));
		} else {
			conditions.push(eq(suratMasuk.penomoranId, penomoranId));
		}
	}
	if (tanggalMulai !== undefined) {
		conditions.push(gte(suratMasuk.tanggalTerima, tanggalMulai));
	}
	if (tanggalAkhir !== undefined) {
		conditions.push(lte(suratMasuk.tanggalTerima, tanggalAkhir));
	}

	return client
		.select({
			id: suratMasuk.id,
			noUrut: suratMasuk.noUrut,
			noBerkas: suratMasuk.noBerkas,
			pengirim: suratMasuk.pengirim,
			tanggalSurat: suratMasuk.tanggalSurat,
			noSurat: suratMasuk.noSurat,
			perihal: suratMasuk.perihal,
			noPetunjuk: suratMasuk.noPetunjuk,
			noPaket: suratMasuk.noPaket,
			sifat: suratMasuk.sifat,
			tanggalTerima: suratMasuk.tanggalTerima,
			namaPenerima: suratMasuk.namaPenerima,
			nipPenerima: suratMasuk.nipPenerima,
			pangkatPenerima: suratMasuk.pangkatPenerima,
			penomoranId: suratMasuk.penomoranId,
			namaPenomoran: penomoran.nama
		})
		.from(suratMasuk)
		.innerJoin(penomoran, eq(suratMasuk.penomoranId, penomoran.id))
		.where(and(...conditions))
		.orderBy(asc(suratMasuk.noUrut), asc(suratMasuk.tanggalTerima), asc(suratMasuk.id));
};
