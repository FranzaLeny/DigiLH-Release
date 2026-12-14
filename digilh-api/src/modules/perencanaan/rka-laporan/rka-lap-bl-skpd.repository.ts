import { inArray } from 'drizzle-orm';

import db, { type DbTransaction } from '@core/lib/db';
import { rkaSubGiatRinci } from '@modules/perencanaan/rka-sub-kegiatan-rinci/rka-sub-kegiatan-rinci.schema';

export interface FindManyRinciTotalsForSkpdParams {
	subGiatIds: string[];
	client?: typeof db | DbTransaction;
}

export const findManyRinciTotalsForSkpd = async (params: FindManyRinciTotalsForSkpdParams) => {
	const { subGiatIds, client = db } = params;

	if (subGiatIds.length === 0) return [];

	return client
		.select({
			rkaSubGiatId: rkaSubGiatRinci.rkaSubGiatId,
			kodeAkun: rkaSubGiatRinci.kodeAkun,
			totalHarga: rkaSubGiatRinci.totalHarga,
			totalHargaMurni: rkaSubGiatRinci.totalHargaMurni
		})
		.from(rkaSubGiatRinci)
		.where(inArray(rkaSubGiatRinci.rkaSubGiatId, subGiatIds));
};
