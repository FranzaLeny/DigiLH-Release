import type { DbTransaction } from '@core/lib/db';
import { db } from '@core/lib/db';
import { AppError } from '@/core/utils/error';
import { sortPangkat } from '@/core/utils/pegawai';

import type { PresensiPegawaiInsert, UpsertPresensiPegawaiInput } from './presensi.model';
import {
	deletePresensiPegawaiByPegawaiIds,
	findPegawaiAktifByIds,
	findPegawaiAktifBySkpd,
	findPresensiPegawaiByPengaturanId,
	upsertPresensiPegawai
} from './presensi-pegawai.repository';
import { findOnePresensiPengaturan } from './presensi-pengaturan.repository';

const JENIS_PEGAWAI_ORDER: Record<string, number> = { PNS: 1, PPPK: 2, NON_ASN: 3 };

interface BasePegawai {
	id?: string;
	pegawaiId: string;
	jenisPegawai: 'PNS' | 'PPPK' | 'NON_ASN';
	jenisKelamin: 'L' | 'P';
	eselon: number | null;
	kodePangkatGolongan: string | null;
	nip: string | null;
	nama: string;
	jabatan: string | null;
	pangkatGolongan: { golongan: string | null; ruang: string | null } | null;
}

export const sortPegawai = (a: BasePegawai, b: BasePegawai) => {
	const orderA = JENIS_PEGAWAI_ORDER[a.jenisPegawai] || 99;
	const orderB = JENIS_PEGAWAI_ORDER[b.jenisPegawai] || 99;
	if (orderA !== orderB) return orderA - orderB;
	const isAsnA = ['PNS', 'PPPK'].includes(a.jenisPegawai);
	const isAsnB = ['PNS', 'PPPK'].includes(b.jenisPegawai);
	if (isAsnA && isAsnB) {
		if (a.eselon !== b.eselon) {
			const valA = typeof a.eselon === 'number' ? a.eselon : 999;
			const valB = typeof b.eselon === 'number' ? b.eselon : 999;
			return valA - valB;
		}

		if (a.kodePangkatGolongan !== b.kodePangkatGolongan) {
			return sortPangkat(b.pangkatGolongan, a.pangkatGolongan);
		}
		return (a.nip || '999').localeCompare(b.nip || '999');
	}
	return a.nama.localeCompare(b.nama);
};

export const generatePresensiPegawai = async (id: string, skpdId: string, tx: DbTransaction) => {
	const pegawaiAktif = await findPegawaiAktifBySkpd({ skpdId, client: tx }).then((d) =>
		d?.map((d) => ({ ...d, pegawaiId: d.id })).sort(sortPegawai)
	);
	const pengaturanLama = await findOnePresensiPengaturan({ skpdId, client: tx, withSkpd: false });
	const pegawaiAktifMap = new Map(pegawaiAktif.map((p) => [p.id, p]));
	const oldItems: {
		jenisPegawai: 'PNS' | 'PPPK' | 'NON_ASN';
		jenisKelamin: 'L' | 'P';
		nama: string;
		nip: string | null;
		jabatan: string | null;
		kodePangkatGolongan: string | null;
		eselon: number | null;
		id: string;
		pegawaiId: string;
		pangkatGolongan: { golongan: string | null; ruang: string | null } | null;
	}[] = [];

	if (pengaturanLama) {
		const presensiPegawaiLama = await findPresensiPegawaiByPengaturanId({
			pengaturanId: pengaturanLama.id,
			client: tx
		});
		presensiPegawaiLama.forEach((p) => {
			const pegawai = pegawaiAktifMap.get(p.pegawaiId!);
			if (pegawai) {
				oldItems.push({
					...p,
					id: pegawai.id,
					jenisPegawai: pegawai.jenisPegawai,
					jenisKelamin: pegawai.jenisKelamin,
					nama: pegawai.nama,
					nip: pegawai.nip,
					jabatan: pegawai.jabatan,
					kodePangkatGolongan: pegawai.kodePangkatGolongan,
					eselon: pegawai.eselon
				});
			}
		});
		const presensiPegawaiLamaIds = new Set(oldItems.map((p) => p.pegawaiId));
		const pegawaiBaru = pegawaiAktif.filter((p) => !presensiPegawaiLamaIds.has(p.pegawaiId));
		for (const baru of pegawaiBaru) {
			let insertIndex = oldItems.length;
			for (let i = 0; i < oldItems.length; i++) {
				if (sortPegawai(baru, oldItems[i]) < 0) {
					insertIndex = i;
					break;
				}
			}
			oldItems.splice(insertIndex, 0, baru);
		}
	}

	const merged = oldItems?.length > 0 ? oldItems : pegawaiAktif;

	const finalDaftar = merged.map((p, index) => ({
		pengaturanId: id,
		pegawaiId: p.pegawaiId,
		nomorUrut: index + 1,
		jenisPegawai: p.jenisPegawai,
		jenisKelamin: p.jenisKelamin,
		nama: p.nama,
		nip: p.nip,
		jabatan: p.jabatan,
		kodePangkatGolongan: p.kodePangkatGolongan,
		eselon: p.eselon
	}));
	return await upsertPresensiPegawai({ values: finalDaftar, client: tx });
};

export const modifyPresensiPegawai = async (
	pengaturanId: string,
	data: UpsertPresensiPegawaiInput
) => {
	const toDelete: string[] = [];
	const pewgawaiIds: string[] = [];
	const toUpsert: { pegawaiId: string; nomorUrut: number }[] = [];

	for (const item of data.presensiPegawai) {
		if (item.nomorUrut === 0) {
			toDelete.push(item.pegawaiId);
		} else {
			toUpsert.push(item);
		}
		pewgawaiIds.push(item.pegawaiId);
	}
	await db.transaction(async (tx) => {
		const pengaturan = await findOnePresensiPengaturan({
			id: pengaturanId,
			client: tx,
			withSkpd: false
		});

		if (!pengaturan) {
			throw new AppError({
				statusCode: 404,
				errorCode: 'NOT_FOUND',
				message: 'Pengaturan tidak ditemukan'
			});
		}
		const allPegawai = await findPegawaiAktifByIds({
			skpdId: pengaturan.skpdId,
			pegawaiIds: pewgawaiIds,
			client: tx
		});

		await deletePresensiPegawaiByPegawaiIds({ pengaturanId, pegawaiIds: toDelete, client: tx });
		const insertData: PresensiPegawaiInsert[] = [];

		for (const item of toUpsert) {
			const p = allPegawai.find((x: { id: string }) => x.id === item.pegawaiId);
			if (p) {
				insertData.push({
					pengaturanId,
					pegawaiId: p.id,
					nomorUrut: item.nomorUrut,
					jenisPegawai: p.jenisPegawai,
					jenisKelamin: p.jenisKelamin,
					nama: p.nama,
					nip: p.nip,
					jabatan: p.jabatan,
					kodePangkatGolongan: p.kodePangkatGolongan,
					eselon: p.eselon
				});
			}
		}

		if (insertData.length > 0) {
			await upsertPresensiPegawai({ values: insertData, client: tx });
		}
	});

	return { message: 'Anggota presensi berhasil diperbarui' };
};
