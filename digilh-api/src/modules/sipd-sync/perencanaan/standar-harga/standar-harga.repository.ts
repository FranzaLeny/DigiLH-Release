import { sql } from 'drizzle-orm';

import db from '@core/lib/db';
import { mapStandarHargaAkun, standarHarga } from '@/modules/schema';

import type {
	UpsertMapStandarHargaAkunParams,
	UpsertStandarHargaSipdParams
} from './standar-harga.model';

export const upsertStandarHargaSipd = async (params: UpsertStandarHargaSipdParams) => {
	const { items, client = db } = params;
	if (items.length === 0) return [];

	return await client
		.insert(standarHarga)
		.values(items)
		.onConflictDoUpdate({
			target: [standarHarga.id],
			set: {
				harga: sql`excluded.${sql.raw(standarHarga.harga.name)}`,
				kelompok: sql`excluded.${sql.raw(standarHarga.kelompok.name)}`,
				kodeKelStandarHarga: sql`excluded.${sql.raw(standarHarga.kodeKelStandarHarga.name)}`,
				kodeStandarHarga: sql`excluded.${sql.raw(standarHarga.kodeStandarHarga.name)}`,
				namaKelStandarHarga: sql`excluded.${sql.raw(standarHarga.namaKelStandarHarga.name)}`,
				namaStandarHarga: sql`excluded.${sql.raw(standarHarga.namaStandarHarga.name)}`,
				nilaiTkdn: sql`excluded.${sql.raw(standarHarga.nilaiTkdn.name)}`,
				satuan: sql`excluded.${sql.raw(standarHarga.satuan.name)}`,
				tahun: sql`excluded.${sql.raw(standarHarga.tahun.name)}`,
				tipeStandarHarga: sql`excluded.${sql.raw(standarHarga.tipeStandarHarga.name)}`,
				status: sql`excluded.${sql.raw(standarHarga.status.name)}`,
				isPdn: sql`excluded.${sql.raw(standarHarga.isPdn.name)}`,
				isSipd: sql`excluded.${sql.raw(standarHarga.isSipd.name)}`,
				spek: sql`excluded.${sql.raw(standarHarga.spek.name)}`,
				sipdId: sql`excluded.${sql.raw(standarHarga.sipdId.name)}`,
				sipdDaerahId: sql`excluded.${sql.raw(standarHarga.sipdDaerahId.name)}`,
				sipdKelStandarHargaId: sql`excluded.${sql.raw(standarHarga.sipdKelStandarHargaId.name)}`,
				updatedBy: sql`excluded.${sql.raw(standarHarga.updatedBy.name)}`,
				updatedAt: sql`now()`
			}
		})
		.returning({ id: standarHarga.id });
};

export const upsertMapStandarHargaAkunSipd = async (params: UpsertMapStandarHargaAkunParams) => {
	const { items, client = db } = params;
	if (items.length === 0) return [];
	return await client
		.insert(mapStandarHargaAkun)
		.values(items)
		.onConflictDoNothing()
		.returning({
			standarHargaId: mapStandarHargaAkun.standarHargaId,
			akunId: mapStandarHargaAkun.akunId
		});
};
