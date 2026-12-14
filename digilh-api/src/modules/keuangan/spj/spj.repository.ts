import { and, asc, eq } from 'drizzle-orm';

import db, { type DbTransaction } from '@core/lib/db';

import { spj } from './spj.schema';

export interface SpjQuery {
	tahun?: number;
	skpdId?: string;
}

interface FindSpjListParams {
	query: SpjQuery;
	client?: typeof db | DbTransaction;
}

export const findManySpj = async (params: FindSpjListParams) => {
	const { query, client = db } = params;
	const conditions = [];
	if (query.tahun) {
		conditions.push(eq(spj.tahun, query.tahun));
	}

	if (query.skpdId) {
		conditions.push(eq(spj.skpdId, query.skpdId));
	}

	const whereClause =
		conditions.length > 1 ? and(...conditions) : conditions.length > 0 ? conditions[0] : undefined;

	return client.query.spj.findMany({ where: whereClause, orderBy: [asc(spj.kodeUrut)] });
};
