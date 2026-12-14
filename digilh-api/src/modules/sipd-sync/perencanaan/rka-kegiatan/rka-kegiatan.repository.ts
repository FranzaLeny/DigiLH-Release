import { sql } from 'drizzle-orm';

import db from '@core/lib/db';
import { rkaGiat, rkaGiatCapaian, rkaGiatHasil, rkaGiatOutput } from '@/modules/schema';

import type {
	UpsertRkaGiatCapaianSipdParams,
	UpsertRkaGiatHasilSipdParams,
	UpsertRkaGiatOutputSipdParams,
	UpsertRkaGiatSipdParams
} from './rka-kegiatan.model';

export const upsertRkaGiatSipd = async (params: UpsertRkaGiatSipdParams) => {
	const { items, client = db } = params;
	if (items.length === 0) return [];

	return await client
		.insert(rkaGiat)
		.values(items)
		.onConflictDoUpdate({
			target: [rkaGiat.id],
			set: {
				sipdBlId: sql`excluded.${sql.raw(rkaGiat.sipdBlId.name)}`,
				giatId: sql`excluded.${sql.raw(rkaGiat.giatId.name)}`,
				kodeBl: sql`excluded.${sql.raw(rkaGiat.kodeBl.name)}`,
				sasaran: sql`excluded.${sql.raw(rkaGiat.sasaran.name)}`,
				jadwalId: sql`excluded.${sql.raw(rkaGiat.jadwalId.name)}`,
				updatedBy: sql`excluded.${sql.raw(rkaGiat.updatedBy.name)}`,
				updatedAt: sql`now()`
			}
		})
		.returning({ id: rkaGiat.id });
};

export const upsertRkaGiatCapaianSipd = async (params: UpsertRkaGiatCapaianSipdParams) => {
	const { items, client = db } = params;
	if (items.length === 0) return [];

	return await client
		.insert(rkaGiatCapaian)
		.values(items)
		.onConflictDoUpdate({
			target: [rkaGiatCapaian.id],
			set: {
				rkaGiatId: sql`excluded.${sql.raw(rkaGiatCapaian.rkaGiatId.name)}`,
				tolakUkur: sql`excluded.${sql.raw(rkaGiatCapaian.tolakUkur.name)}`,
				target: sql`excluded.${sql.raw(rkaGiatCapaian.target.name)}`,
				satuan: sql`excluded.${sql.raw(rkaGiatCapaian.satuan.name)}`,
				targetTeks: sql`excluded.${sql.raw(rkaGiatCapaian.targetTeks.name)}`,
				kodeRpjm: sql`excluded.${sql.raw(rkaGiatCapaian.kodeRpjm.name)}`,
				sipdId: sql`excluded.${sql.raw(rkaGiatCapaian.sipdId.name)}`,
				updatedBy: sql`excluded.${sql.raw(rkaGiatCapaian.updatedBy.name)}`,
				updatedAt: sql`now()`
			}
		})
		.returning({ id: rkaGiatCapaian.id });
};

export const upsertRkaGiatHasilSipd = async (params: UpsertRkaGiatHasilSipdParams) => {
	const { items, client = db } = params;
	if (items.length === 0) return [];

	return await client
		.insert(rkaGiatHasil)
		.values(items)
		.onConflictDoUpdate({
			target: [rkaGiatHasil.id],
			set: {
				rkaGiatId: sql`excluded.${sql.raw(rkaGiatHasil.rkaGiatId.name)}`,
				tolakUkur: sql`excluded.${sql.raw(rkaGiatHasil.tolakUkur.name)}`,
				target: sql`excluded.${sql.raw(rkaGiatHasil.target.name)}`,
				satuan: sql`excluded.${sql.raw(rkaGiatHasil.satuan.name)}`,
				targetTeks: sql`excluded.${sql.raw(rkaGiatHasil.targetTeks.name)}`,
				tolakUkurSub: sql`excluded.${sql.raw(rkaGiatHasil.tolakUkurSub.name)}`,
				targetSub: sql`excluded.${sql.raw(rkaGiatHasil.targetSub.name)}`,
				satuanSub: sql`excluded.${sql.raw(rkaGiatHasil.satuanSub.name)}`,
				targetSubTeks: sql`excluded.${sql.raw(rkaGiatHasil.targetSubTeks.name)}`,
				sipdId: sql`excluded.${sql.raw(rkaGiatHasil.sipdId.name)}`,
				updatedBy: sql`excluded.${sql.raw(rkaGiatHasil.updatedBy.name)}`,
				updatedAt: sql`now()`
			}
		})
		.returning({ id: rkaGiatHasil.id });
};

export const upsertRkaGiatOutputSipd = async (params: UpsertRkaGiatOutputSipdParams) => {
	const { items, client = db } = params;
	if (items.length === 0) return [];

	return await client
		.insert(rkaGiatOutput)
		.values(items)
		.onConflictDoUpdate({
			target: [rkaGiatOutput.id],
			set: {
				rkaGiatId: sql`excluded.${sql.raw(rkaGiatOutput.rkaGiatId.name)}`,
				tolakUkur: sql`excluded.${sql.raw(rkaGiatOutput.tolakUkur.name)}`,
				target: sql`excluded.${sql.raw(rkaGiatOutput.target.name)}`,
				satuan: sql`excluded.${sql.raw(rkaGiatOutput.satuan.name)}`,
				targetTeks: sql`excluded.${sql.raw(rkaGiatOutput.targetTeks.name)}`,
				kodeRpjm: sql`excluded.${sql.raw(rkaGiatOutput.kodeRpjm.name)}`,
				kodeRenstra: sql`excluded.${sql.raw(rkaGiatOutput.kodeRenstra.name)}`,
				sipdId: sql`excluded.${sql.raw(rkaGiatOutput.sipdId.name)}`,
				updatedBy: sql`excluded.${sql.raw(rkaGiatOutput.updatedBy.name)}`,
				updatedAt: sql`now()`
			}
		})
		.returning({ id: rkaGiatOutput.id });
};
