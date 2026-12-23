import {
	and,
	desc,
	eq,
	getTableColumns,
	ilike,
	isNotNull,
	lt,
	or,
	type SQL,
	sql
} from 'drizzle-orm';

import db, { type DbTransaction } from '@core/lib/db';
import { suratKlasifikasi } from '@modules/umum/klasifikasi-surat/klasifikasi-surat.schema';
import { penomoran } from '@modules/umum/penomoran/penomoran.schema';

import type {
	LabPengujianListRow,
	LabPengujianQueryFilter,
	LabPengujianRow,
	NewLabPengujian,
	NewLabPengujianDetail
} from './lab-pengujian.model';
import { labPengujian, labPengujianDetail } from './lab-pengujian.schema';

const buildPengujianConditions = (filter?: LabPengujianQueryFilter): SQL[] => {
	const conditions: SQL[] = [];

	if (filter?.status !== undefined) {
		conditions.push(eq(labPengujian.status, filter.status));
	}
	if (filter?.tahun !== undefined) {
		conditions.push(eq(labPengujian.tahun, filter.tahun));
	}
	if (filter?.penomoranId) {
		conditions.push(eq(labPengujian.penomoranId, filter.penomoranId));
	}
	if (filter?.search) {
		const pattern = `%${filter.search}%`;
		conditions.push(
			or(ilike(labPengujian.namaLokasi, pattern), ilike(labPengujian.kesimpulan, pattern))!
		);
	}

	return conditions;
};

export const findManyPengujian = async ({
	client = db,
	filter
}: {
	client?: typeof db | DbTransaction;
	filter?: LabPengujianQueryFilter;
}): Promise<LabPengujianListRow[]> => {
	const conditions = buildPengujianConditions(filter);
	const limit = filter?.limit ?? 10;
	const page = filter?.page ?? 1;
	const offset = (page - 1) * limit;

	return client
		.select({
			...getTableColumns(labPengujian),
			klasifikasiKode: suratKlasifikasi.kode,
			penomoranTemplate: penomoran.template,
			penomoranKode: penomoran.kode,
			kodeSkpd: penomoran.kodeSkpd
		})
		.from(labPengujian)
		.leftJoin(suratKlasifikasi, eq(labPengujian.klasifikasiId, suratKlasifikasi.id))
		.leftJoin(penomoran, eq(labPengujian.penomoranId, penomoran.id))
		.where(conditions.length ? and(...conditions) : undefined)
		.orderBy(desc(labPengujian.createdAt))
		.limit(limit)
		.offset(offset);
};

export const countPengujian = async ({
	client = db,
	filter
}: {
	client?: typeof db | DbTransaction;
	filter?: LabPengujianQueryFilter;
}): Promise<number> => {
	const conditions = buildPengujianConditions(filter);

	const res = await client
		.select({ count: sql<number>`cast(count(*) as int)` })
		.from(labPengujian)
		.where(conditions.length ? and(...conditions) : undefined);

	return res[0]?.count ?? 0;
};

export const findPengujianById = async ({
	client = db,
	id,
	query
}: {
	client?: typeof db | DbTransaction;
	id: string;
	query?: { status?: { eq?: number } };
}) => {
	const conditions = [eq(labPengujian.id, id)];

	if (query?.status?.eq !== undefined) {
		conditions.push(eq(labPengujian.status, query.status.eq));
	}
	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const isPublic = query?.status?.eq !== undefined;
	if (isPublic) {
		const pegawaiPublicColumns = {
			id: true,
			nama: true,
			nip: true,
			jabatanId: true,
			pangkatGolonganId: true,
			skpdId: true
		} as const;

		return await client.query.labPengujian.findFirst({
			where: whereClause,
			with: {
				detail: true,
				klasifikasi: { columns: { id: true, kode: true, nama: true } },
				penomoran: true,
				permohonan: {
					columns: {
						id: true,
						jenis: true,
						tanggal: true,
						tahun: true,
						nomorUrut: true,
						namaPemohon: true,
						namaLokasi: true,
						status: true
					}
				},
				titikPantau: true,
				kopSurat: true,
				penandatangan1: { columns: pegawaiPublicColumns },
				penandatangan2: { columns: pegawaiPublicColumns }
			}
		});
	}

	const row = await client.query.labPengujian.findFirst({
		where: whereClause,
		with: {
			detail: true,
			klasifikasi: { columns: { id: true, kode: true, nama: true } },
			penomoran: true,
			permohonan: true,
			titikPantau: true,
			kopSurat: true,
			penandatangan1: true,
			penandatangan2: true
		}
	});
	return row;
};

export const findPengujianByIdForUpdate = async ({
	client = db,
	id
}: {
	client?: typeof db | DbTransaction;
	id: string;
}): Promise<LabPengujianRow | undefined> => {
	const rows = await client.select().from(labPengujian).where(eq(labPengujian.id, id)).for('update');
	return rows[0];
};

export const findLatestPengujianByPenomoran = async ({
	client = db,
	penomoranId
}: {
	client?: typeof db | DbTransaction;
	penomoranId: string;
}): Promise<LabPengujianRow | undefined> => {
	const rows = await client
		.select()
		.from(labPengujian)
		.where(and(eq(labPengujian.penomoranId, penomoranId), isNotNull(labPengujian.nomorUrut)))
		.orderBy(desc(labPengujian.nomorUrut))
		.limit(1);
	return rows[0];
};

export const insertPengujian = async ({
	client = db,
	data
}: {
	client?: typeof db | DbTransaction;
	data: NewLabPengujian;
}): Promise<LabPengujianRow> => {
	const rows = await client.insert(labPengujian).values(data).returning();
	return rows[0];
};

export const updatePengujian = async (params: {
	id: string;
	data: Partial<NewLabPengujian>;
	query?: { lt?: { status?: number } };
	client?: typeof db | DbTransaction;
}): Promise<LabPengujianRow | undefined> => {
	const { id, data, client = db, query } = params;
	const conditions = [eq(labPengujian.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(labPengujian.status, query.lt.status));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	const [result] = await client
		.update(labPengujian)
		.set({ ...data, updatedAt: new Date() })
		.where(whereClause)
		.returning();
	return result;
};

export const deletePengujian = async (params: {
	id: string;
	query?: { lt?: { status?: number } };
	client?: typeof db | DbTransaction;
}): Promise<boolean> => {
	const { id, client = db, query } = params;
	const conditions = [eq(labPengujian.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(labPengujian.status, query.lt.status));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	const result = await client
		.delete(labPengujian)
		.where(whereClause)
		.returning({ id: labPengujian.id });
	return result.length > 0;
};

export const insertPengujianDetails = async ({
	client = db,
	details
}: {
	client?: typeof db | DbTransaction;
	details: NewLabPengujianDetail[];
}): Promise<void> => {
	if (details.length === 0) return;
	await client.insert(labPengujianDetail).values(details);
};

export const deletePengujianDetails = async ({
	client = db,
	pengujianId
}: {
	client?: typeof db | DbTransaction;
	pengujianId: string;
}): Promise<void> => {
	await client.delete(labPengujianDetail).where(eq(labPengujianDetail.pengujianId, pengujianId));
};
