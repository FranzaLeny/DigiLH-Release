import { and, eq } from 'drizzle-orm';

import db, { type DbTransaction } from '@core/lib/db';
import { akun, mapAkunTahun } from '@modules/perencanaan/akun/akun.schema';
import { rkaSubGiatRinciKel } from '@modules/perencanaan/rka-sub-kegiatan-rinci-kel/rka-sub-kegiatan-rinci-kel.schema';
import { rkaSubGiatRinciKet } from '@modules/perencanaan/rka-sub-kegiatan-rinci-ket/rka-sub-kegiatan-rinci-ket.schema';
import {
	mapStandarHargaAkun,
	standarHarga
} from '@modules/perencanaan/standar-harga/standar-harga.schema';

import { rkaJadwal } from '../rka-jadwal/rka-jadwal.schema';
import { rkaSubGiat, rkaSubGiatDana } from '../rka-sub-kegiatan/rka-sub-kegiatan.schema';
import type { RkaSubGiatRinciInsert } from './rka-sub-kegiatan-rinci.model';
import { rkaSubGiatRinci } from './rka-sub-kegiatan-rinci.schema';

export interface FindManyRkaSubGiatRinciOptions {
	rkaSubGiatId: string;
}

interface FindManyRkaSubGiatRinciParams {
	options: FindManyRkaSubGiatRinciOptions;
	client?: typeof db | DbTransaction;
}

export const findRkaSubGiatContextForRinciList = async (params: {
	rkaSubGiatId: string;
	client?: typeof db | DbTransaction;
}) => {
	const { rkaSubGiatId, client = db } = params;
	const rows = await client
		.select({
			id: rkaSubGiat.id,
			kodeSubGiat: rkaSubGiat.kodeSubGiat,
			isPerubahan: rkaJadwal.isPerubahan
		})
		.from(rkaSubGiat)
		.innerJoin(rkaJadwal, eq(rkaJadwal.id, rkaSubGiat.jadwalId))
		.where(eq(rkaSubGiat.id, rkaSubGiatId))
		.limit(1);

	const subGiatRow = rows[0];
	if (!subGiatRow) return undefined;

	const danaList = await client
		.select({
			id: rkaSubGiatDana.id,
			nama: rkaSubGiatDana.nama,
			sipdId: rkaSubGiatDana.sipdId,
			sipdSumberDanaId: rkaSubGiatDana.sipdSumberDanaId,
			pagu: rkaSubGiatDana.pagu
		})
		.from(rkaSubGiatDana)
		.where(eq(rkaSubGiatDana.rkaSubGiatId, rkaSubGiatId));

	return { ...subGiatRow, rkaSubGiatDana: danaList };
};

export const findManyRkaSubGiatRinci = async (params: FindManyRkaSubGiatRinciParams) => {
	const { options, client = db } = params;
	const { rkaSubGiatId } = options;

	return await client
		.select({
			id: rkaSubGiatRinci.id,
			sipdId: rkaSubGiatRinci.sipdId,
			sipdDanaId: rkaSubGiatRinci.sipdDanaId,
			rkaSubGiatDanaId: rkaSubGiatRinci.rkaSubGiatDanaId,
			kelompokId: rkaSubGiatRinci.kelompokId,
			keteranganId: rkaSubGiatRinci.keteranganId,
			jenisBl: rkaSubGiatRinci.jenisBl,
			lokusAkunTeks: rkaSubGiatRinci.lokusAkunTeks,
			kodeAkun: rkaSubGiatRinci.kodeAkun,
			akunLevel: akun.level,
			akunNama: akun.namaAkun,
			kelompokNama: rkaSubGiatRinciKel.nama,
			kelompokIsPaket: rkaSubGiatRinciKel.isPaket,
			keteranganNama: rkaSubGiatRinciKet.nama,
			namaStandarHarga: rkaSubGiatRinci.namaStandarHarga,
			spek: rkaSubGiatRinci.spek,
			koefisien: rkaSubGiatRinci.koefisien,
			koefisienMurni: rkaSubGiatRinci.koefisienMurni,
			sat1: rkaSubGiatRinci.sat1,
			sat2: rkaSubGiatRinci.sat2,
			sat3: rkaSubGiatRinci.sat3,
			sat4: rkaSubGiatRinci.sat4,
			vol1: rkaSubGiatRinci.vol1,
			vol2: rkaSubGiatRinci.vol2,
			vol3: rkaSubGiatRinci.vol3,
			vol4: rkaSubGiatRinci.vol4,
			volume: rkaSubGiatRinci.volume,
			volumeMurni: rkaSubGiatRinci.volumeMurni,
			hargaSatuan: rkaSubGiatRinci.hargaSatuan,
			hargaSatuanMurni: rkaSubGiatRinci.hargaSatuanMurni,
			pajak: rkaSubGiatRinci.pajak,
			pajakMurni: rkaSubGiatRinci.pajakMurni,
			totalHarga: rkaSubGiatRinci.totalHarga,
			totalHargaMurni: rkaSubGiatRinci.totalHargaMurni
		})
		.from(rkaSubGiatRinci)
		.leftJoin(akun, eq(rkaSubGiatRinci.akunId, akun.id))
		.leftJoin(rkaSubGiatRinciKel, eq(rkaSubGiatRinci.kelompokId, rkaSubGiatRinciKel.id))
		.leftJoin(rkaSubGiatRinciKet, eq(rkaSubGiatRinci.keteranganId, rkaSubGiatRinciKet.id))
		.leftJoin(rkaSubGiatDana, eq(rkaSubGiatRinci.rkaSubGiatDanaId, rkaSubGiatDana.id))
		.where(eq(rkaSubGiatRinci.rkaSubGiatId, rkaSubGiatId));
};

interface FindRkaSubGiatRinciByIdParams {
	id: string;
	client?: typeof db | DbTransaction;
}

export const findRkaSubGiatRinciById = async (params: FindRkaSubGiatRinciByIdParams) => {
	const { id, client = db } = params;
	return client.query.rkaSubGiatRinci.findFirst({
		where: eq(rkaSubGiatRinci.id, id),
		with: {
			createdByUser: { columns: { name: true, username: true } },
			updatedByUser: { columns: { name: true, username: true } },
			akun: { columns: { id: true, kodeAkun: true, namaAkun: true, level: true } },
			standarHarga: {
				columns: {
					id: true,
					kodeStandarHarga: true,
					namaStandarHarga: true,
					tipeStandarHarga: true,
					kelompok: true,
					satuan: true,
					nilaiTkdn: true,
					spek: true,
					harga: true
				}
			},
			rkaSubGiatDana: {
				columns: { id: true, nama: true, kode: true, pagu: true, sumberDanaId: true }
			},
			rkaSubGiat: {
				with: {
					rkaJadwal: {
						columns: {
							id: true,
							tahun: true,
							isPerubahan: true,
							isSipd: true,
							namaSubTahap: true,
							namaTahap: true,
							waktuMulai: true,
							waktuSelesai: true,
							status: true
						}
					},
					rkaSubGiatDana: {
						columns: { id: true, nama: true, kode: true, pagu: true, sumberDanaId: true }
					}
				}
			},
			keterangan: true,
			kelompok: true
		}
	});
};

interface InsertRkaSubGiatRinciParams {
	data: RkaSubGiatRinciInsert;
	client?: typeof db | DbTransaction;
}

export const insertRkaSubGiatRinci = async (params: InsertRkaSubGiatRinciParams) => {
	const { data, client = db } = params;
	const result = await client.insert(rkaSubGiatRinci).values(data).returning();
	return result[0];
};

interface UpdateRkaSubGiatRinciParams {
	id: string;
	data: Partial<RkaSubGiatRinciInsert>;
	client?: typeof db | DbTransaction;
}

export const updateRkaSubGiatRinci = async (params: UpdateRkaSubGiatRinciParams) => {
	const { id, data, client = db } = params;
	const result = await client
		.update(rkaSubGiatRinci)
		.set({ ...data, updatedAt: new Date() })
		.where(eq(rkaSubGiatRinci.id, id))
		.returning();
	return result[0];
};

export interface FindRkaRinciSubGiatJadwalStatusParams {
	id: string;
	client?: typeof db | DbTransaction;
}

export const findRkaRinciForModify = async (params: FindRkaRinciSubGiatJadwalStatusParams) => {
	const { id, client = db } = params;
	const result = await client
		.select({
			rinci: rkaSubGiatRinci,
			rkaSubGiatAktifId: rkaSubGiat.rkaSubGiatAktifId,
			kunciBlRinci: rkaSubGiat.kunciBlRinci,
			kunciBl: rkaSubGiat.kunciBl,
			statusJadwal: rkaJadwal.status,
			waktuSelesai: rkaJadwal.waktuSelesai,
			isPerubahan: rkaJadwal.isPerubahan,
			tahun: rkaJadwal.tahun
		})
		.from(rkaSubGiatRinci)
		.innerJoin(rkaSubGiat, eq(rkaSubGiat.id, rkaSubGiatRinci.rkaSubGiatId))
		.innerJoin(rkaJadwal, eq(rkaJadwal.id, rkaSubGiat.jadwalId))
		.where(eq(rkaSubGiatRinci.id, id))
		.limit(1);

	return result[0];
};

export const findRkaRinciSubGiatJadwalStatus = async (
	params: FindRkaRinciSubGiatJadwalStatusParams
) => {
	const { id, client = db } = params;

	const result = await client
		.select({
			id: rkaSubGiatRinci.id,
			rkaSubGiatAktifId: rkaSubGiat.rkaSubGiatAktifId,
			rkaSubGiatId: rkaSubGiatRinci.rkaSubGiatId,
			kunciBlRinci: rkaSubGiat.kunciBlRinci,
			kunciBl: rkaSubGiat.kunciBl,
			statusJadwal: rkaJadwal.status,
			waktuSelesai: rkaJadwal.waktuSelesai,
			isPerubahan: rkaJadwal.isPerubahan,
			tahun: rkaJadwal.tahun,
			totalHargaMurni: rkaSubGiatRinci.totalHargaMurni,
			volumeMurni: rkaSubGiatRinci.volumeMurni
		})
		.from(rkaSubGiatRinci)
		.innerJoin(rkaSubGiat, eq(rkaSubGiat.id, rkaSubGiatRinci.rkaSubGiatId))
		.innerJoin(rkaJadwal, eq(rkaJadwal.id, rkaSubGiat.jadwalId))
		.where(eq(rkaSubGiatRinci.id, id))
		.limit(1);

	return result[0];
};

interface DeleteRkaSubGiatRinciParams {
	id: string;
	client?: typeof db | DbTransaction;
}

export const deleteRkaSubGiatRinci = async (params: DeleteRkaSubGiatRinciParams) => {
	const { id, client = db } = params;
	const result = await client.delete(rkaSubGiatRinci).where(eq(rkaSubGiatRinci.id, id)).returning();
	return result[0];
};

export const findAkunForRinci = async (params: {
	akunId: string;
	tahun: number;
	client?: typeof db | DbTransaction;
}) => {
	const { akunId, tahun, client = db } = params;
	const result = await client
		.select({ akun, tahunMatch: mapAkunTahun.tahun })
		.from(akun)
		.leftJoin(mapAkunTahun, and(eq(mapAkunTahun.akunId, akun.id), eq(mapAkunTahun.tahun, tahun)))
		.where(eq(akun.id, akunId))
		.limit(1);

	return result[0];
};

export const findStandarHargaWithAkunCheck = async (params: {
	standarHargaId: string;
	akunId: string;
	client?: typeof db | DbTransaction;
}) => {
	const { standarHargaId, akunId, client = db } = params;
	const result = await client
		.select({ standarHarga, mappedAkunId: mapStandarHargaAkun.akunId })
		.from(standarHarga)
		.leftJoin(
			mapStandarHargaAkun,
			and(
				eq(mapStandarHargaAkun.standarHargaId, standarHarga.id),
				eq(mapStandarHargaAkun.akunId, akunId)
			)
		)
		.where(eq(standarHarga.id, standarHargaId))
		.limit(1);

	return result[0];
};

export const findKelompokByIdForRinci = async (params: {
	id?: string | null;
	client?: typeof db | DbTransaction;
}) => {
	const { id, client = db } = params;
	if (!id) return null;
	const result = await client
		.select({ id: rkaSubGiatRinciKel.id, rkaSubGiatAktifId: rkaSubGiatRinciKel.rkaSubGiatAktifId })
		.from(rkaSubGiatRinciKel)
		.where(eq(rkaSubGiatRinciKel.id, id))
		.limit(1);
	return result[0] ?? null;
};

export const findKeteranganByIdForRinci = async (params: {
	id?: string | null;
	client?: typeof db | DbTransaction;
}) => {
	const { id, client = db } = params;
	if (!id) return null;
	const result = await client
		.select({ id: rkaSubGiatRinciKet.id, rkaSubGiatAktifId: rkaSubGiatRinciKet.rkaSubGiatAktifId })
		.from(rkaSubGiatRinciKet)
		.where(eq(rkaSubGiatRinciKet.id, id))
		.limit(1);
	return result[0];
};

export const findRkaSubGiatDanaByIdForRinci = async (params: {
	id?: string | null;
	client?: typeof db | DbTransaction;
}) => {
	const { id, client = db } = params;
	if (!id) return null;
	const result = await client
		.select({ id: rkaSubGiatDana.id, rkaSubGiatId: rkaSubGiatDana.rkaSubGiatId })
		.from(rkaSubGiatDana)
		.where(eq(rkaSubGiatDana.id, id))
		.limit(1);
	return result[0];
};
