import { and, eq, inArray, sql } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import type { DbTransaction } from '@core/lib/db';
import { db } from '@core/lib/db';
import { pegawai } from '@modules/umum/pegawai/pegawai.schema';

import type { PresensiPegawaiInsert } from './presensi.model';
import { presensiPegawai } from './presensi.schema';

interface UpsertPresensiPegawaiParams {
	values: PresensiPegawaiInsert[];
	client?: DbTransaction;
}

export const upsertPresensiPegawai = async (params: UpsertPresensiPegawaiParams) => {
	const { values, client = db } = params;
	if (values.length === 0) return [];

	const result = await client
		.insert(presensiPegawai)
		.values(values)
		.onConflictDoUpdate({
			target: [presensiPegawai.pengaturanId, presensiPegawai.pegawaiId],
			set: { nomorUrut: sql`excluded.${sql.raw(presensiPegawai.nomorUrut.name)}` }
		})
		.returning({
			id: presensiPegawai.id,
			pegawaiId: presensiPegawai.pegawaiId,
			nomorUrut: presensiPegawai.nomorUrut
		});
	return result;
};

interface DeletePresensiPegawaiByPegawaiIdsParams {
	pengaturanId: string;
	pegawaiIds: string[];
	client?: DbTransaction;
}

export const deletePresensiPegawaiByPegawaiIds = async (
	params: DeletePresensiPegawaiByPegawaiIdsParams
) => {
	const { pengaturanId, pegawaiIds, client = db } = params;
	if (pegawaiIds.length === 0) return;
	await client
		.delete(presensiPegawai)
		.where(
			and(
				eq(presensiPegawai.pengaturanId, pengaturanId),
				inArray(presensiPegawai.pegawaiId, pegawaiIds)
			)
		);
};

interface FindPresensiPegawaiByPengaturanIdParams {
	pengaturanId: string;
	client?: DbTransaction;
}

export const findPresensiPegawaiByPengaturanId = async (
	params: FindPresensiPegawaiByPengaturanIdParams
) => {
	const { pengaturanId, client = db } = params;
	return await client.query.presensiPegawai.findMany({
		where: (t, { eq }) => eq(t.pengaturanId, pengaturanId),
		orderBy: (t, { asc }) => [asc(t.nomorUrut)],
		columns: {
			nomorUrut: true,
			pegawaiId: true,
			jenisPegawai: true,
			jenisKelamin: true,
			nama: true,
			nip: true,
			jabatan: true,
			kodePangkatGolongan: true,
			eselon: true
		},
		with: { pangkatGolongan: true }
	});
};

interface FindPegawaiAktifBySkpdParams {
	skpdId: string;
	client?: DbTransaction;
}

export const findPegawaiAktifBySkpd = async (params: FindPegawaiAktifBySkpdParams) => {
	const { skpdId, client = db } = params;
	return await client.query.pegawai.findMany({
		where: (t, { eq, and }) => and(eq(t.skpdId, skpdId), eq(t.status, STATUS.ACTIVE)),
		columns: {
			id: true,
			jenisPegawai: true,
			jenisKelamin: true,
			nama: true,
			nip: true,
			jabatan: true,
			kodePangkatGolongan: true,
			eselon: true
		},
		with: { pangkatGolongan: true }
	});
};

interface FindPegawaiAktifByIdsParams {
	skpdId: string;
	pegawaiIds: string[];
	client?: DbTransaction;
}

export const findPegawaiAktifByIds = async (params: FindPegawaiAktifByIdsParams) => {
	const { skpdId, pegawaiIds, client = db } = params;
	if (pegawaiIds.length === 0) return [];
	return await client
		.select({
			id: pegawai.id,
			jenisPegawai: pegawai.jenisPegawai,
			jenisKelamin: pegawai.jenisKelamin,
			nama: pegawai.nama,
			nip: pegawai.nip,
			jabatan: pegawai.jabatan,
			kodePangkatGolongan: pegawai.kodePangkatGolongan,
			eselon: pegawai.eselon
		})
		.from(pegawai)
		.where(
			and(
				eq(pegawai.skpdId, skpdId),
				eq(pegawai.status, STATUS.ACTIVE),
				inArray(pegawai.id, pegawaiIds)
			)
		);
};
