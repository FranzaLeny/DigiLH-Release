import { and, desc, eq, gte, lt, lte, sql } from 'drizzle-orm';

import db, { type DbTransaction } from '@core/lib/db';
import { pegawai } from '@modules/umum/pegawai/pegawai.schema';
import { user } from '@/modules/schema';

import type { PresensiLogInsert } from './presensi.model';
import { presensiLog } from './presensi.schema';

export const findPresensiLogById = async (params: {
	id: string;
	client?: typeof db | DbTransaction;
	withRelation?: boolean;
}) => {
	const { id, client = db, withRelation = true } = params;
	const relations = {
		pegawai: { columns: { nama: true, nip: true, skpdId: true, namaSkpd: true } },
		verifikatorUser: { columns: { name: true, username: true } },
		pengaturan: {
			columns: {
				jamIstirahatMulai: true,
				jamIstirahatSelesai: true,
				jamMasuk: true,
				jamPulang: true,
				latitude: true,
				longitude: true,
				radius: true
			}
		}
	} as const;
	return client.query.presensiLog.findFirst({
		where: eq(presensiLog.id, id),
		with: withRelation ? relations : (undefined as unknown as typeof relations)
	});
};

export const findMaxTanggalPresensiLogByPengaturanId = async (params: {
	pengaturanId: string;
	client?: typeof db | DbTransaction;
}) => {
	const { pengaturanId, client = db } = params;
	const last = await client.query.presensiLog.findFirst({
		where: eq(presensiLog.pengaturanId, pengaturanId),
		columns: { tanggal: true },
		orderBy: (t, { desc }) => desc(t.tanggal)
	});
	return last?.tanggal;
};

type FilterLogsDate = { tanggalMulai: string; tanggalSelesai: string } | { tanggal: string };

export interface FindManyPresensiLogOptions {
	skpdId?: string;
	pegawaiId?: string;
	tipe?: string;
	filterDate: FilterLogsDate;
	nip?: string;
	status?: number;
	limit?: number;
	offset?: number;
}

export const findManyPresensiLog = async (
	options: FindManyPresensiLogOptions,
	client: typeof db | DbTransaction = db
) => {
	const { filterDate, skpdId, pegawaiId, tipe, status, nip, limit, offset } = options;

	const conditions = [];

	if (skpdId) conditions.push(eq(pegawai.skpdId, skpdId));
	if (pegawaiId) conditions.push(eq(presensiLog.pegawaiId, pegawaiId));
	if (nip) conditions.push(eq(pegawai.nip, nip));
	if (tipe) conditions.push(eq(presensiLog.tipe, tipe));
	if (status !== undefined) conditions.push(eq(presensiLog.status, status));

	if ('tanggal' in filterDate) {
		conditions.push(eq(presensiLog.tanggal, filterDate.tanggal));
	} else {
		conditions.push(gte(presensiLog.tanggal, filterDate.tanggalMulai));
		conditions.push(lte(presensiLog.tanggal, filterDate.tanggalSelesai));
	}

	let query = client
		.select({
			id: presensiLog.id,
			pegawaiId: presensiLog.pegawaiId,
			pengaturanId: presensiLog.pengaturanId,
			tanggal: presensiLog.tanggal,
			tipe: presensiLog.tipe,
			waktu: presensiLog.waktu,
			latitude: presensiLog.latitude,
			longitude: presensiLog.longitude,
			fotoUrl: presensiLog.fotoUrl,
			status: presensiLog.status,
			verifikatorId: presensiLog.verifikatorId,
			waktuVerifikasi: presensiLog.waktuVerifikasi,
			alasanPenolakan: presensiLog.alasanPenolakan,
			keterangan: presensiLog.keterangan,
			deviceId: presensiLog.deviceId,
			syncAt: presensiLog.syncAt,
			createdAt: presensiLog.createdAt,
			updatedAt: presensiLog.updatedAt,
			isLuarRadius: presensiLog.isLuarRadius,
			namaVerifikator: user.name,
			pegawai: {
				nama: pegawai.nama,
				nip: pegawai.nip,
				skpdId: pegawai.skpdId,
				namaSkpd: pegawai.namaSkpd
			}
		})
		.from(presensiLog)
		.innerJoin(pegawai, eq(presensiLog.pegawaiId, pegawai.id))
		.leftJoin(user, eq(presensiLog.verifikatorId, user.id))
		.where(and(...conditions))
		.orderBy(desc(presensiLog.waktu), desc(presensiLog.syncAt))
		.$dynamic();

	if (limit) query = query.limit(limit);
	if (offset) query = query.offset(offset);

	const rows = await query;
	return rows;
};

export const countManyPresensiLog = async (
	options: FindManyPresensiLogOptions,
	client: typeof db | DbTransaction = db
) => {
	const { filterDate, skpdId, pegawaiId, tipe, status, nip } = options;

	const conditions = [];

	if (skpdId) conditions.push(eq(pegawai.skpdId, skpdId));
	if (pegawaiId) conditions.push(eq(presensiLog.pegawaiId, pegawaiId));
	if (nip) conditions.push(eq(pegawai.nip, nip));
	if (tipe) conditions.push(eq(presensiLog.tipe, tipe));
	if (status !== undefined) conditions.push(eq(presensiLog.status, status));

	if ('tanggal' in filterDate) {
		conditions.push(eq(presensiLog.tanggal, filterDate.tanggal));
	} else {
		conditions.push(gte(presensiLog.tanggal, filterDate.tanggalMulai));
		conditions.push(lte(presensiLog.tanggal, filterDate.tanggalSelesai));
	}

	const result = await client
		.select({ count: sql<string>`count(*)` })
		.from(presensiLog)
		.innerJoin(pegawai, eq(presensiLog.pegawaiId, pegawai.id))
		.where(and(...conditions));
	return Number(result[0].count);
};

export const insertPresensiLogs = async (
	data: PresensiLogInsert[],
	client: typeof db | DbTransaction = db
) => {
	if (data.length === 0) return [];
	return await client.insert(presensiLog).values(data).onConflictDoNothing().returning();
};

export const updatePresensiLogVerifikasi = async (
	id: string,
	data: {
		status: number;
		verifikatorId: string | null;
		waktuVerifikasi: Date | null;
		alasanPenolakan?: string | null;
		syncAt?: Date | null;
	},
	queryStatus?: number,
	client: typeof db | DbTransaction = db
) => {
	const conditions = [eq(presensiLog.id, id)];
	if (queryStatus !== undefined) conditions.push(eq(presensiLog.status, queryStatus));
	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	const [result] = await client
		.update(presensiLog)
		.set({ ...data, updatedAt: new Date() })
		.where(whereClause)
		.returning();
	return result;
};

export const deletePresensiLog = async (params: {
	id: string;
	client?: typeof db | DbTransaction;
	query?: { lt?: { status?: number } };
}) => {
	const { client = db, id, query } = params;
	const conditions = [eq(presensiLog.id, id)];
	if (query?.lt?.status !== undefined) conditions.push(lt(presensiLog.status, query.lt.status));
	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const [result] = await client.delete(presensiLog).where(whereClause).returning();
	return result;
};
