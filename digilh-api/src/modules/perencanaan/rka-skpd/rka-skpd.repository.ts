import { and, asc, desc, eq, exists, gte, sql } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import db, { type DbTransaction } from '@core/lib/db';
import { rkaJadwal } from '@modules/perencanaan/rka-jadwal/rka-jadwal.schema';
import { rkaSubGiat } from '@modules/perencanaan/rka-sub-kegiatan/rka-sub-kegiatan.schema';
import { rkaSubGiatRinci } from '@modules/perencanaan/rka-sub-kegiatan-rinci/rka-sub-kegiatan-rinci.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';

import type { RkaSkpdInsert } from './rka-skpd.model';
import { rkaSkpd, rkaSkpdKepala } from './rka-skpd.schema';

export const findManyRkaSkpd = async (params: {
	jadwalId?: string;
	tahun?: number;
	search?: string;
	limit?: number;
	offset?: number;
	client?: typeof db | DbTransaction;
}) => {
	const { jadwalId, tahun, search, limit, offset, client = db } = params;

	const subGiatSubquery = client
		.select({
			rkaSkpdId: rkaSubGiat.rkaSkpdId,
			jumlahSubGiat: sql<number>`count(*)`.as('jml_sub_giat'),
			subGiatTerbuka: sql<number>`count(*) FILTER (WHERE ${rkaSubGiat.kunciBl} = 0)`.as(
				'sub_giat_terbuka'
			),
			subGiatRinciTerbuka: sql<number>`count(*) FILTER (WHERE ${rkaSubGiat.kunciBlRinci} = 0)`.as(
				'sub_giat_rinci_terbuka'
			)
		})
		.from(rkaSubGiat)
		.groupBy(rkaSubGiat.rkaSkpdId)
		.as('sg');

	const conditions = [];

	if (jadwalId !== undefined) {
		conditions.push(eq(rkaSkpd.jadwalId, jadwalId));
	} else {
		const activeJadwalConditions = [
			eq(rkaJadwal.id, rkaSkpd.jadwalId),
			eq(rkaJadwal.status, STATUS.ACTIVE)
		];
		if (tahun !== undefined) {
			activeJadwalConditions.push(eq(rkaJadwal.tahun, tahun));
		}
		conditions.push(
			exists(
				client
					.select({ one: sql`1` })
					.from(rkaJadwal)
					.where(and(...activeJadwalConditions))
			)
		);
	}

	if (search) {
		const searchExpr = sql`coalesce(${skpd.kode}, '') || ' ' || coalesce(${skpd.nama}, '')`;
		conditions.push(sql`${searchExpr} ILIKE ${`%${search}%`}`);
	}

	const queryBuilder = client
		.select({
			id: rkaSkpd.id,
			tahun: rkaSkpd.tahun,
			skpdId: rkaSkpd.skpdId,
			sipdSkpdId: skpd.sipdSkpdId,
			kodeSkpd: skpd.kode,
			namaSkpd: skpd.nama,

			pagu: rkaSkpd.pagu,
			batasanPagu: rkaSkpd.batasanPagu,
			paguMurni: rkaSkpd.paguMurni,
			jumlahSubGiat: sql<number>`coalesce(${subGiatSubquery.jumlahSubGiat}, 0)`.mapWith(Number),
			subGiatTerbuka: sql<number>`coalesce(${subGiatSubquery.subGiatTerbuka}, 0)`.mapWith(Number),
			subGiatRinciTerbuka: sql<number>`coalesce(${subGiatSubquery.subGiatRinciTerbuka}, 0)`.mapWith(
				Number
			),
			jadwalId: rkaSkpd.jadwalId,
			tapdId: rkaSkpd.tapdId,
			isDefault: skpd.isDefault
		})
		.from(rkaSkpd)
		.innerJoin(skpd, eq(rkaSkpd.skpdId, skpd.id))
		.leftJoin(subGiatSubquery, eq(rkaSkpd.id, subGiatSubquery.rkaSkpdId))
		.where(and(...conditions))
		.orderBy(desc(skpd.isDefault), asc(skpd.kode))
		.$dynamic();

	if (limit !== undefined) queryBuilder.limit(limit);
	if (offset !== undefined) queryBuilder.offset(offset);

	return queryBuilder;
};

export const countRkaSkpd = async (params: {
	jadwalId?: string;
	tahun?: number;
	search?: string;
	client?: typeof db | DbTransaction;
}) => {
	const { jadwalId, tahun, search, client = db } = params;
	const conditions = [];

	if (jadwalId !== undefined) {
		conditions.push(eq(rkaSkpd.jadwalId, jadwalId));
	} else {
		const activeJadwalConditions = [
			eq(rkaJadwal.id, rkaSkpd.jadwalId),
			eq(rkaJadwal.status, STATUS.ACTIVE)
		];
		if (tahun !== undefined) {
			activeJadwalConditions.push(eq(rkaJadwal.tahun, tahun));
		}
		conditions.push(
			exists(
				client
					.select({ one: sql`1` })
					.from(rkaJadwal)
					.where(and(...activeJadwalConditions))
			)
		);
	}

	if (search) {
		const searchExpr = sql`coalesce(${skpd.kode}, '') || ' ' || coalesce(${skpd.nama}, '')`;
		conditions.push(sql`${searchExpr} ILIKE ${`%${search}%`}`);
	}

	const result = await client
		.select({ count: sql<string>`count(*)` })
		.from(rkaSkpd)
		.innerJoin(skpd, eq(rkaSkpd.skpdId, skpd.id))
		.where(and(...conditions));

	return Number(result[0].count);
};

export const findRkaSkpdById = async (params: {
	id: string;
	client?: typeof db | DbTransaction;
}) => {
	const { id, client = db } = params;

	const subGiatSubquery = client
		.select({
			rkaSkpdId: rkaSubGiat.rkaSkpdId,
			jumlahSubGiat: sql<number>`count(*)`.mapWith(Number).as('jml_sub_giat'),
			paguSubGiat: sql<string>`coalesce(sum(${rkaSubGiat.pagu}), 0)`.as('pagu_sub_giat'),
			subGiatTerbuka: sql<number>`count(*) FILTER (WHERE ${rkaSubGiat.kunciBl} = 0)`.as(
				'sub_giat_terbuka'
			),
			subGiatRinciTerbuka: sql<number>`count(*) FILTER (WHERE ${rkaSubGiat.kunciBlRinci} = 0)`.as(
				'sub_giat_rinci_terbuka'
			)
		})
		.from(rkaSubGiat)
		.groupBy(rkaSubGiat.rkaSkpdId)
		.as('sg');

	const rinciGiatSubquery = client
		.select({
			rkaSkpdId: rkaSubGiat.rkaSkpdId,
			paguRincian: sql<string>`coalesce(sum(${rkaSubGiatRinci.totalHarga}), 0)`.as('pagu_rinci'),
			paguRincianMurni: sql<string>`coalesce(sum(${rkaSubGiatRinci.totalHargaMurni}), 0)`.as(
				'pagu_rinci_murni'
			)
		})
		.from(rkaSubGiatRinci)
		.innerJoin(rkaSubGiat, eq(rkaSubGiat.id, rkaSubGiatRinci.rkaSubGiatId))
		.groupBy(rkaSubGiat.rkaSkpdId)
		.as('rg');

	const result = await client
		.select({
			id: rkaSkpd.id,
			tahun: rkaSkpd.tahun,
			skpdId: rkaSkpd.skpdId,
			unitId: rkaSkpd.unitId,
			pagu: rkaSkpd.pagu,
			paguMurni: rkaSkpd.paguMurni,
			kodeSkpd: skpd.kode,
			namaSkpd: skpd.nama,

			batasanPagu: rkaSkpd.batasanPagu,
			jumlahSubGiat: sql<number>`coalesce(${subGiatSubquery.jumlahSubGiat}, 0)`.mapWith(Number),
			subGiatTerbuka: sql<number>`coalesce(${subGiatSubquery.subGiatTerbuka}, 0)`.mapWith(Number),
			subGiatRinciTerbuka: sql<number>`coalesce(${subGiatSubquery.subGiatRinciTerbuka}, 0)`.mapWith(
				Number
			),
			paguSubGiat: sql<number>`coalesce(${subGiatSubquery.paguSubGiat}, 0)`,
			paguRincian: sql<string>`coalesce(${rinciGiatSubquery.paguRincian}, '0')`,
			paguRincianMurni: sql<string>`coalesce(${rinciGiatSubquery.paguRincianMurni}, '0')`,
			jadwalId: rkaSkpd.jadwalId,
			tapdId: rkaSkpd.tapdId
		})
		.from(rkaSkpd)
		.innerJoin(skpd, eq(rkaSkpd.skpdId, skpd.id))

		.leftJoin(subGiatSubquery, eq(rkaSkpd.id, subGiatSubquery.rkaSkpdId))
		.leftJoin(rinciGiatSubquery, eq(rkaSkpd.id, rinciGiatSubquery.rkaSkpdId))
		.where(eq(rkaSkpd.id, id))
		.limit(1);

	return result[0];
};

export const updateRkaSkpd = async (params: {
	id: string;
	data: Partial<RkaSkpdInsert>;
	client?: typeof db | DbTransaction;
	query?: { isJadwalOpen?: boolean };
}) => {
	const { id, data, client = db, query } = params;
	const conditions = [eq(rkaSkpd.id, id)];

	if (query?.isJadwalOpen) {
		const now = new Date();
		conditions.push(
			exists(
				client
					.select({ one: sql`1` })
					.from(rkaJadwal)
					.where(
						and(
							eq(rkaJadwal.id, rkaSkpd.jadwalId),
							eq(rkaJadwal.status, STATUS.ACTIVE),
							gte(rkaJadwal.waktuSelesai, now)
						)
					)
			)
		);
	}

	const result = await client
		.update(rkaSkpd)
		.set({ ...data, updatedAt: new Date() })
		.where(and(...conditions))
		.returning();

	return result[0];
};

export const findRkaSkpdJadwalStatus = async (params: {
	id: string;
	client?: typeof db | DbTransaction;
}) => {
	const { id, client = db } = params;
	const result = await client
		.select({ id: rkaSkpd.id, statusJadwal: rkaJadwal.status, waktuSelesai: rkaJadwal.waktuSelesai })
		.from(rkaSkpd)
		.innerJoin(rkaJadwal, eq(rkaJadwal.id, rkaSkpd.jadwalId))
		.where(eq(rkaSkpd.id, id))
		.limit(1);

	return result[0];
};

export const insertRkaSkpdKepala = async (params: {
	data: {
		rkaSkpdId: string;
		skpdId?: string | null;
		subSkpdId?: string | null;
		kepalaSkpdPegawaiId?: string | null;
		jabatanKepalaSkpd: string;
		namaKepalaSkpd: string;
		nipKepalaSkpd: string;
		pangkatKepalaSkpd?: string | null;
	};
	client?: typeof db | DbTransaction;
}) => {
	const { data, client = db } = params;
	return client.insert(rkaSkpdKepala).values(data).returning();
};

export const updateRkaSkpdKepala = async (params: {
	id: string;
	data: {
		kepalaSkpdPegawaiId?: string | null;
		jabatanKepalaSkpd?: string;
		namaKepalaSkpd?: string;
		nipKepalaSkpd?: string;
		pangkatKepalaSkpd?: string;
	};
	client?: typeof db | DbTransaction;
}) => {
	const { id, data, client = db } = params;
	return client.update(rkaSkpdKepala).set(data).where(eq(rkaSkpdKepala.id, id)).returning();
};

export const findRkaSkpdKepalaById = async (params: {
	id: string;
	client?: typeof db | DbTransaction;
}) => {
	const { id, client = db } = params;
	const [result] = await client
		.select()
		.from(rkaSkpdKepala)
		.where(eq(rkaSkpdKepala.id, id))
		.limit(1);
	return result;
};

export const findManyRkaSkpdKepala = async (params: {
	rkaSkpdId: string;
	skpdId?: string;
	subSkpdId?: string;
	client?: typeof db | DbTransaction;
}) => {
	const { rkaSkpdId, skpdId, subSkpdId, client = db } = params;
	const conditions = [eq(rkaSkpdKepala.rkaSkpdId, rkaSkpdId)];
	if (skpdId !== undefined) {
		conditions.push(eq(rkaSkpdKepala.skpdId, skpdId));
	}
	if (subSkpdId !== undefined) {
		conditions.push(eq(rkaSkpdKepala.subSkpdId, subSkpdId));
	}

	return client
		.select()
		.from(rkaSkpdKepala)
		.where(and(...conditions));
};

interface FindSkpdKepalaBySkpd {
	skpdId: string;
	client?: typeof db | DbTransaction;
}

export const findSkpdKepalaBySkpd = async (params: FindSkpdKepalaBySkpd) => {
	const { skpdId, client = db } = params;

	return await client.query.rkaSkpdKepala.findFirst({
		where: eq(rkaSkpdKepala.skpdId, skpdId),
		with: { skpd: { columns: { kode: true, nama: true } } },
		orderBy: [desc(rkaSkpdKepala.rkaSkpdId)]
	});
};
