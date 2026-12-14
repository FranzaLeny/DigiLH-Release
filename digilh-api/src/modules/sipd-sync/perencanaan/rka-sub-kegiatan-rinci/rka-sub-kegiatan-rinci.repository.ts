import { inArray, sql } from 'drizzle-orm';

import db from '@core/lib/db';
import {
	akun,
	rkaSubGiat,
	rkaSubGiatDana,
	rkaSubGiatRinci,
	rkaSubGiatRinciKel,
	rkaSubGiatRinciKet,
	standarHarga
} from '@/modules/schema';

import type {
	FindExistingIdsSipdParams,
	UpsertRkaSubGiatRinciSipdParams
} from './rka-sub-kegiatan-rinci.model';

export const upsertRkaSubGiatRinciSipd = async (params: UpsertRkaSubGiatRinciSipdParams) => {
	const { items, client = db } = params;
	if (items.length === 0) return [];

	return await client
		.insert(rkaSubGiatRinci)
		.values(items)
		.onConflictDoUpdate({
			target: [rkaSubGiatRinci.id],
			set: {
				jenisBl: sql`excluded.${sql.raw(rkaSubGiatRinci.jenisBl.name)}`,
				kodeAkun: sql`excluded.${sql.raw(rkaSubGiatRinci.kodeAkun.name)}`,
				isLokusAkun: sql`excluded.${sql.raw(rkaSubGiatRinci.isLokusAkun.name)}`,
				lokusAkunTeks: sql`excluded.${sql.raw(rkaSubGiatRinci.lokusAkunTeks.name)}`,
				kuaMurni: sql`excluded.${sql.raw(rkaSubGiatRinci.kuaMurni.name)}`,
				kuaPak: sql`excluded.${sql.raw(rkaSubGiatRinci.kuaPak.name)}`,
				standarHargaId: sql`excluded.${sql.raw(rkaSubGiatRinci.standarHargaId.name)}`,
				kodeStandarHarga: sql`excluded.${sql.raw(rkaSubGiatRinci.kodeStandarHarga.name)}`,
				namaStandarHarga: sql`excluded.${sql.raw(rkaSubGiatRinci.namaStandarHarga.name)}`,
				namaStandarNfs: sql`excluded.${sql.raw(rkaSubGiatRinci.namaStandarNfs.name)}`,
				namaJenisUsul: sql`excluded.${sql.raw(rkaSubGiatRinci.namaJenisUsul.name)}`,
				namaUsulan: sql`excluded.${sql.raw(rkaSubGiatRinci.namaUsulan.name)}`,
				koefisien: sql`excluded.${sql.raw(rkaSubGiatRinci.koefisien.name)}`,
				koefisienMurni: sql`excluded.${sql.raw(rkaSubGiatRinci.koefisienMurni.name)}`,
				spek: sql`excluded.${sql.raw(rkaSubGiatRinci.spek.name)}`,
				sat1: sql`excluded.${sql.raw(rkaSubGiatRinci.sat1.name)}`,
				sat2: sql`excluded.${sql.raw(rkaSubGiatRinci.sat2.name)}`,
				sat3: sql`excluded.${sql.raw(rkaSubGiatRinci.sat3.name)}`,
				sat4: sql`excluded.${sql.raw(rkaSubGiatRinci.sat4.name)}`,
				vol1: sql`excluded.${sql.raw(rkaSubGiatRinci.vol1.name)}`,
				vol2: sql`excluded.${sql.raw(rkaSubGiatRinci.vol2.name)}`,
				vol3: sql`excluded.${sql.raw(rkaSubGiatRinci.vol3.name)}`,
				vol4: sql`excluded.${sql.raw(rkaSubGiatRinci.vol4.name)}`,
				volume: sql`excluded.${sql.raw(rkaSubGiatRinci.volume.name)}`,
				volumeMurni: sql`excluded.${sql.raw(rkaSubGiatRinci.volumeMurni.name)}`,
				hargaSatuan: sql`excluded.${sql.raw(rkaSubGiatRinci.hargaSatuan.name)}`,
				hargaSatuanMurni: sql`excluded.${sql.raw(rkaSubGiatRinci.hargaSatuanMurni.name)}`,
				pajak: sql`excluded.${sql.raw(rkaSubGiatRinci.pajak.name)}`,
				pajakMurni: sql`excluded.${sql.raw(rkaSubGiatRinci.pajakMurni.name)}`,
				totalHarga: sql`excluded.${sql.raw(rkaSubGiatRinci.totalHarga.name)}`,
				totalHargaMurni: sql`excluded.${sql.raw(rkaSubGiatRinci.totalHargaMurni.name)}`,
				setSisaKontrak: sql`excluded.${sql.raw(rkaSubGiatRinci.setSisaKontrak.name)}`,
				sshLocked: sql`excluded.${sql.raw(rkaSubGiatRinci.sshLocked.name)}`,
				akunId: sql`excluded.${sql.raw(rkaSubGiatRinci.akunId.name)}`,
				rkaSubGiatId: sql`excluded.${sql.raw(rkaSubGiatRinci.rkaSubGiatId.name)}`,
				kelompokId: sql`excluded.${sql.raw(rkaSubGiatRinci.kelompokId.name)}`,
				keteranganId: sql`excluded.${sql.raw(rkaSubGiatRinci.keteranganId.name)}`,
				rkaSubGiatDanaId: sql`excluded.${sql.raw(rkaSubGiatRinci.rkaSubGiatDanaId.name)}`,
				sipdId: sql`excluded.${sql.raw(rkaSubGiatRinci.sipdId.name)}`,
				sipdUnikId: sql`excluded.${sql.raw(rkaSubGiatRinci.sipdUnikId.name)}`,
				sipdAkunId: sql`excluded.${sql.raw(rkaSubGiatRinci.sipdAkunId.name)}`,
				sipdDanaId: sql`excluded.${sql.raw(rkaSubGiatRinci.sipdDanaId.name)}`,
				sipdStandarHargaId: sql`excluded.${sql.raw(rkaSubGiatRinci.sipdStandarHargaId.name)}`,
				sipdBltId: sql`excluded.${sql.raw(rkaSubGiatRinci.sipdBltId.name)}`,
				sipdJenisUsulId: sql`excluded.${sql.raw(rkaSubGiatRinci.sipdJenisUsulId.name)}`,
				sipdStandarNfsId: sql`excluded.${sql.raw(rkaSubGiatRinci.sipdStandarNfsId.name)}`,
				sipdUsulanId: sql`excluded.${sql.raw(rkaSubGiatRinci.sipdUsulanId.name)}`,
				updatedBy: sql`excluded.${sql.raw(rkaSubGiatRinci.updatedBy.name)}`,
				updatedAt: sql`now()`
			}
		})
		.returning({ id: rkaSubGiatRinci.id });
};

export const findExistingRkaSubGiatIds = async (params: FindExistingIdsSipdParams) => {
	const { ids, client = db } = params;
	return await client
		.select({ id: rkaSubGiat.id })
		.from(rkaSubGiat)
		.where(inArray(rkaSubGiat.id, ids));
};

export const findExistingAkunIds = async (params: FindExistingIdsSipdParams) => {
	const { ids, client = db } = params;
	return await client.select({ id: akun.id }).from(akun).where(inArray(akun.id, ids));
};

export const findExistingKelompokIds = async (params: FindExistingIdsSipdParams) => {
	const { ids, client = db } = params;
	return await client
		.select({ id: rkaSubGiatRinciKel.id })
		.from(rkaSubGiatRinciKel)
		.where(inArray(rkaSubGiatRinciKel.id, ids));
};

export const findExistingKeteranganIds = async (params: FindExistingIdsSipdParams) => {
	const { ids, client = db } = params;
	return await client
		.select({ id: rkaSubGiatRinciKet.id })
		.from(rkaSubGiatRinciKet)
		.where(inArray(rkaSubGiatRinciKet.id, ids));
};

export const findExistingRkaSubGiatDanaIds = async (params: FindExistingIdsSipdParams) => {
	const { ids, client = db } = params;
	return await client
		.select({ id: rkaSubGiatDana.id })
		.from(rkaSubGiatDana)
		.where(inArray(rkaSubGiatDana.id, ids));
};

export const findExistingStandarHargaIds = async (params: FindExistingIdsSipdParams) => {
	const { ids, client = db } = params;
	return await client
		.select({ id: standarHarga.id })
		.from(standarHarga)
		.where(inArray(standarHarga.id, ids));
};
