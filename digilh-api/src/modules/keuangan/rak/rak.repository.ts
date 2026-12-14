import { and, asc, eq, inArray, type SQL } from 'drizzle-orm';

import db, { type DbTransaction } from '@core/lib/db';
import { akun, mapAkunTahun } from '@modules/perencanaan/akun/akun.schema';

import { rak } from './rak.schema';

export interface RakQuery {
	skpdId?: string;
	rkaSubGiatId?: string;
	jadwalId?: string;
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
