import { and, asc, eq, gt, inArray, or, type SQL, sql } from 'drizzle-orm';

import db, { type DbTransaction } from '@core/lib/db';
import { akun, mapAkunTahun } from '@modules/perencanaan/akun/akun.schema';
import { rkaJadwal } from '@modules/perencanaan/rka-jadwal/rka-jadwal.schema';
import { rkaSubGiat } from '@modules/perencanaan/rka-sub-kegiatan/rka-sub-kegiatan.schema';
import { rkaSubGiatRinci } from '@modules/perencanaan/rka-sub-kegiatan-rinci/rka-sub-kegiatan-rinci.schema';

import { rak } from './rak.schema';

export interface RakQuery {
	skpdId?: string;
	rkaSubGiatId?: string;
	jadwalId?: string;
}

export interface FormRakPerencanaanQuery {
	skpdId?: string;
	rkaSkpdId?: string;
	rkaSubGiatId?: string;
	jadwalId?: string;
	withZeroData?: boolean;
}

interface FindRakListParams {
	query: RakQuery;
	client?: typeof db | DbTransaction;
}

export const findRakList = async (params: FindRakListParams) => {
	const { query, client = db } = params;
	const conditions: SQL[] = [];

	if (query.rkaSubGiatId) {
		conditions.push(eq(rak.rkaSubGiatId, query.rkaSubGiatId));
	} else if (query.jadwalId) {
		conditions.push(eq(rak.jadwalId, query.jadwalId));
		if (query.skpdId) {
			conditions.push(eq(rak.skpdId, query.skpdId));
		}
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	return client.query.rak.findMany({
		where: whereClause,
		orderBy: [asc(rak.kodeSubSkpd), asc(rak.kodeGiat), asc(rak.kodeSubGiat), asc(rak.kodeAkun)],
		with: { spj: { columns: { realisasi: true } } }
	});
};

interface FindAkunByKodesParams {
	kodes: string[];
	tahun: number;
	client?: typeof db | DbTransaction;
}

export const findAkunByKodes = async (params: FindAkunByKodesParams) => {
	const { kodes, tahun, client = db } = params;
	if (!kodes || kodes.length === 0) return [];

	const result = await client
		.select({ id: akun.id, kodeAkun: akun.kodeAkun, namaAkun: akun.namaAkun })
		.from(akun)
		.innerJoin(mapAkunTahun, eq(akun.id, mapAkunTahun.akunId))
		.where(and(inArray(akun.kodeAkun, kodes), eq(mapAkunTahun.tahun, tahun)));

	// Return distinct based on kodeAkun just to be safe
	const uniqueMap = new Map();
	result.forEach((r) => {
		if (!uniqueMap.has(r.kodeAkun)) uniqueMap.set(r.kodeAkun, r);
	});
	return Array.from(uniqueMap.values());
};

interface FindRkaSubGiatAkunForRakFormParams {
	query: FormRakPerencanaanQuery;
	client?: typeof db | DbTransaction;
}

export const findRkaSubGiatAkunForRakForm = async (params: FindRkaSubGiatAkunForRakFormParams) => {
	const { query, client = db } = params;
	const conditions: SQL[] = [];

	if (query.rkaSubGiatId) {
		conditions.push(eq(rkaSubGiat.id, query.rkaSubGiatId));
	} else if (query.rkaSkpdId) {
		conditions.push(eq(rkaSubGiat.rkaSkpdId, query.rkaSkpdId));
	} else if (query.jadwalId && query.skpdId) {
		conditions.push(eq(rkaSubGiat.jadwalId, query.jadwalId), eq(rkaSubGiat.skpdId, query.skpdId));
	}

	if (!query.withZeroData) {
		const hasPositivePagu = or(gt(rkaSubGiat.pagu, 0), gt(rkaSubGiat.paguMurni, 0));
		if (hasPositivePagu) {
			conditions.push(hasPositivePagu);
		}
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const baseQuery = client
		.select({
			rkaSubGiatId: rkaSubGiat.id,
			subGiatId: rkaSubGiat.subGiatId,
			jadwalId: rkaSubGiat.jadwalId,
			tahun: rkaJadwal.tahun,
			isPerubahan: rkaJadwal.isPerubahan,
			kodeUrusan: rkaSubGiat.kodeUrusan,
			namaUrusan: rkaSubGiat.namaUrusan,
			kodeBidangUrusan: rkaSubGiat.kodeBidur,
			namaBidangUrusan: rkaSubGiat.namaBidur,
			kodeSkpd: rkaSubGiat.kodeSkpd,
			namaSkpd: rkaSubGiat.namaSkpd,
			kodeSubSkpd: rkaSubGiat.kodeSubSkpd,
			namaSubSkpd: rkaSubGiat.namaSubSkpd,
			kodeProgram: rkaSubGiat.kodeProgram,
			namaProgram: rkaSubGiat.namaProgram,
			kodeGiat: rkaSubGiat.kodeGiat,
			namaGiat: rkaSubGiat.namaGiat,
			kodeSubGiat: rkaSubGiat.kodeSubGiat,
			namaSubGiat: rkaSubGiat.namaSubGiat,
			kodeAkun: rkaSubGiatRinci.kodeAkun,
			nilai: sql<number>`coalesce(sum(${rkaSubGiatRinci.totalHarga}), 0)::double precision`
		})
		.from(rkaSubGiat)
		.innerJoin(rkaJadwal, eq(rkaSubGiat.jadwalId, rkaJadwal.id))
		.innerJoin(rkaSubGiatRinci, eq(rkaSubGiatRinci.rkaSubGiatId, rkaSubGiat.id))
		.where(whereClause)
		.groupBy(
			rkaSubGiat.id,
			rkaSubGiat.subGiatId,
			rkaSubGiat.jadwalId,
			rkaJadwal.tahun,
			rkaJadwal.isPerubahan,
			rkaSubGiat.kodeUrusan,
			rkaSubGiat.namaUrusan,
			rkaSubGiat.kodeBidur,
			rkaSubGiat.namaBidur,
			rkaSubGiat.kodeSkpd,
			rkaSubGiat.namaSkpd,
			rkaSubGiat.kodeSubSkpd,
			rkaSubGiat.namaSubSkpd,
			rkaSubGiat.kodeProgram,
			rkaSubGiat.namaProgram,
			rkaSubGiat.kodeGiat,
			rkaSubGiat.namaGiat,
			rkaSubGiat.kodeSubGiat,
			rkaSubGiat.namaSubGiat,
			rkaSubGiatRinci.kodeAkun
		)
		.orderBy(
			asc(rkaSubGiat.kodeSubSkpd),
			asc(rkaSubGiat.kodeGiat),
			asc(rkaSubGiat.kodeSubGiat),
			asc(rkaSubGiatRinci.kodeAkun)
		);

	if (!query.withZeroData) {
		return baseQuery.having(sql`coalesce(sum(${rkaSubGiatRinci.totalHarga}), 0) > 0`);
	}

	return baseQuery;
};
