import { sql } from 'drizzle-orm';

import db from '@core/lib/db';
import { akun, mapAkunTahun } from '@/modules/schema';

import type { UpsertAkunSipdParams, UpsertMapAkunTahunParams } from './akun.model';

export const upsertAkunSipd = async (params: UpsertAkunSipdParams) => {
	const { items, client = db } = params;
	if (items.length === 0) return [];

	return await client
		.insert(akun)
		.values(items)
		.onConflictDoUpdate({
			target: [akun.id],
			set: {
				sipdId: sql`excluded.${sql.raw(akun.sipdId.name)}`,
				kodeAkun: sql`excluded.${sql.raw(akun.kodeAkun.name)}`,
				namaAkun: sql`excluded.${sql.raw(akun.namaAkun.name)}`,
				sipdDaerahId: sql`excluded.${sql.raw(akun.sipdDaerahId.name)}`,
				sipdJnsDanaId: sql`excluded.${sql.raw(akun.sipdJnsDanaId.name)}`,
				level: sql`excluded.${sql.raw(akun.level.name)}`,
				deskripsi: sql`excluded.${sql.raw(akun.deskripsi.name)}`,
				isBagiHasil: sql`excluded.${sql.raw(akun.isBagiHasil.name)}`,
				isBankeuKhusus: sql`excluded.${sql.raw(akun.isBankeuKhusus.name)}`,
				isBankeuUmum: sql`excluded.${sql.raw(akun.isBankeuUmum.name)}`,
				isBarjas: sql`excluded.${sql.raw(akun.isBarjas.name)}`,
				isBl: sql`excluded.${sql.raw(akun.isBl.name)}`,
				isBos: sql`excluded.${sql.raw(akun.isBos.name)}`,
				isBtt: sql`excluded.${sql.raw(akun.isBtt.name)}`,
				isBunga: sql`excluded.${sql.raw(akun.isBunga.name)}`,
				isGajiAsn: sql`excluded.${sql.raw(akun.isGajiAsn.name)}`,
				isHibahBrg: sql`excluded.${sql.raw(akun.isHibahBrg.name)}`,
				isHibahUang: sql`excluded.${sql.raw(akun.isHibahUang.name)}`,
				isLocked: sql`excluded.${sql.raw(akun.isLocked.name)}`,
				isModalTanah: sql`excluded.${sql.raw(akun.isModalTanah.name)}`,
				isPembiayaan: sql`excluded.${sql.raw(akun.isPembiayaan.name)}`,
				isPendapatan: sql`excluded.${sql.raw(akun.isPendapatan.name)}`,
				isSosialBrg: sql`excluded.${sql.raw(akun.isSosialBrg.name)}`,
				isSosialUang: sql`excluded.${sql.raw(akun.isSosialUang.name)}`,
				isSubsidi: sql`excluded.${sql.raw(akun.isSubsidi.name)}`,
				isTkdn: sql`excluded.${sql.raw(akun.isTkdn.name)}`,
				setInput: sql`excluded.${sql.raw(akun.setInput.name)}`,
				setKabKota: sql`excluded.${sql.raw(akun.setKabKota.name)}`,
				setLokus: sql`excluded.${sql.raw(akun.setLokus.name)}`,
				setProv: sql`excluded.${sql.raw(akun.setProv.name)}`,
				updatedBy: sql`excluded.${sql.raw(akun.updatedBy.name)}`,
				updatedAt: sql`now()`
			}
		})
		.returning({ id: akun.id });
};

export const upsertMapAkunTahunSipd = async (params: UpsertMapAkunTahunParams) => {
	const { items, client = db } = params;
	if (items.length === 0) return [];

	return await client
		.insert(mapAkunTahun)
		.values(items)
		.onConflictDoNothing()
		.returning({ tahun: mapAkunTahun.tahun, akunId: mapAkunTahun.akunId });
};
