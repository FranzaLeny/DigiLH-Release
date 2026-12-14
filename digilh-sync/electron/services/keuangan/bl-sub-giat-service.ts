import { db } from '@electron/db/connection';
import { stgPetaBlSubGiat, stgRiJadwal, stgRiRkaSkpd } from '@electron/db/schema';
import { sipdPetaFetch } from '@electron/fetchers/sipd-peta';
import { generateRkaSubGiatId } from '@electron/utils/id-generator';
import { sendProcess } from '@electron/utils/logger';
import type { ItemBlSubGiatSipdPeta } from '@shared/types/sipd-penatausahaan/dpa';
import { getAppConfig } from '@shared/utils/app-config';
import { and, eq, sql } from 'drizzle-orm';

import { getJadwalPetaAktif } from './jadwal-service';

export type ScrapeBlSubGiatParams = {
	tahun: number;
	idSkpd: number;
	idJadwal?: number;
	idJadwalPeta?: number;
};

export const scrapeBlSubGiat = async (
	params: ScrapeBlSubGiatParams
): Promise<{ success: boolean; count: number }> => {
	sendProcess.start(params, 'scrapeBlSubGiat');
	const { tahun, idSkpd } = params;
	const { batch_size: batchSize } = getAppConfig();

	let jadwal: { id_jadwal_sipd: number; id_jadwal: number };

	if (params.idJadwalPeta || params.idJadwal) {
		const whereCond = params.idJadwalPeta
			? eq(stgRiJadwal.idJadwalPeta, params.idJadwalPeta)
			: eq(stgRiJadwal.idJadwal, params.idJadwal!);
		const [found] = await db
			.select()
			.from(stgRiJadwal)
			.where(and(eq(stgRiJadwal.tahun, tahun), whereCond))
			.limit(1);

		if (found?.idJadwalPeta) {
			jadwal = { id_jadwal_sipd: found.idJadwal, id_jadwal: found.idJadwalPeta };
		} else {
			jadwal = await getJadwalPetaAktif({ tahun });
		}
	} else {
		jadwal = await getJadwalPetaAktif({ tahun });
	}
	const [skpd] = await db
		.select({ idSkpd: stgRiRkaSkpd.idSkpd, nama: stgRiRkaSkpd.nama })
		.from(stgRiRkaSkpd)
		.where(and(eq(stgRiRkaSkpd.tahun, tahun), eq(stgRiRkaSkpd.idSkpd, idSkpd)))
		.limit(1);
	if (!skpd) {
		throw new Error(
			'Tidak ada data SKPD yang didapat. Silahkan fetch SKPD dari SIPD-RI (perencanaan) terlebih dahulu.'
		);
	}

	let totalItems = 0;

	const res = await sipdPetaFetch.get({ route: 'listSubGiatBySkpd', tahun, id_skpd: skpd.idSkpd });

	const items: ItemBlSubGiatSipdPeta[] = res?.items || [];

	const insertValues = items.map((item) => {
		const idRakSubGiat: string = generateRkaSubGiatId(
			{ id_sub_skpd: item.id_sub_skpd },
			{ id_sub_giat: item.id_sub_giat, id_jadwal: jadwal.id_jadwal_sipd }
		);

		return {
			tahun,
			idRakSubGiat: idRakSubGiat,
			idJadwal: jadwal.id_jadwal_sipd,
			idJadwalPeta: jadwal.id_jadwal,
			idUnit: item.id_unit,
			idSkpd: item.id_skpd,
			idSubSkpd: item.id_sub_skpd,
			idUrusan: item.id_urusan,
			idBidur: item.id_bidang_urusan,
			idProgram: item.id_program,
			idGiat: item.id_giat,
			idSubGiat: item.id_sub_giat,
			nama: item.nama_sub_giat?.replace(/\\r\\n/g, ''),
			namaSubSkpd: item.nama_sub_skpd?.replace(/\\r\\n/g, ''),
			kode: item.kode_sub_giat,
			nilai: item.nilai || 0,
			nilaiRak: item.nilai_rak || 0,
			status: 'new',
			rawJson: JSON.stringify(item)
		};
	});

	await db.transaction(async (tx) => {
		for (let i = 0; i < insertValues.length; i += batchSize) {
			sendProcess.progress(
				'scrapeBlSubGiat',
				Math.min(i + batchSize, insertValues.length),
				insertValues.length
			);
			const chunk = insertValues.slice(i, i + batchSize);
			await tx
				.insert(stgPetaBlSubGiat)
				.values(chunk)
				.onConflictDoUpdate({
					target: [stgPetaBlSubGiat.idRakSubGiat],
					set: {
						tahun: sql`excluded.${sql.raw(stgPetaBlSubGiat.tahun.name)}`,
						idSkpd: sql`excluded.${sql.raw(stgPetaBlSubGiat.idSkpd.name)}`,
						nama: sql`excluded.${sql.raw(stgPetaBlSubGiat.nama.name)}`,
						kode: sql`excluded.${sql.raw(stgPetaBlSubGiat.kode.name)}`,
						nilai: sql`excluded.${sql.raw(stgPetaBlSubGiat.nilai.name)}`,
						nilaiRak: sql`excluded.${sql.raw(stgPetaBlSubGiat.nilaiRak.name)}`,
						status: sql`excluded.${sql.raw(stgPetaBlSubGiat.status.name)}`,
						rawJson: sql`excluded.${sql.raw(stgPetaBlSubGiat.rawJson.name)}`,
						fetchedAt: sql`excluded.${sql.raw(stgPetaBlSubGiat.fetchedAt.name)}`
					}
				})
				.run();
		}
	});

	totalItems += items.length;

	sendProcess.success(totalItems, 'scrapeBlSubGiat');
	return { success: true, count: totalItems };
};

export type CompareBlSubGiatParams = {
	tahun?: number;
	idSkpd?: number;
	idJadwal?: number;
	idJadwalPeta?: number;
};

export const compareBlSubGiat = async (params: CompareBlSubGiatParams = {}) => {
	sendProcess.start(params, 'compareBlSubGiat');
	const { tahun = new Date().getFullYear(), idSkpd, idJadwal, idJadwalPeta } = params;

	const conditions = [eq(stgPetaBlSubGiat.tahun, tahun)];
	if (idSkpd !== undefined && idSkpd !== null) {
		conditions.push(eq(stgPetaBlSubGiat.idSkpd, idSkpd));
	}
	if (idJadwal !== undefined && idJadwal !== null) {
		conditions.push(eq(stgPetaBlSubGiat.idJadwal, idJadwal));
	}
	if (idJadwalPeta !== undefined && idJadwalPeta !== null) {
		conditions.push(eq(stgPetaBlSubGiat.idJadwalPeta, idJadwalPeta));
	}

	const res = await db
		.update(stgPetaBlSubGiat)
		.set({
			status: sql`CASE 
				WHEN ${stgPetaBlSubGiat.syncedHash} IS NULL THEN 'new'
				WHEN ${stgPetaBlSubGiat.syncedHash} != hex(sha3(${sql.raw(stgPetaBlSubGiat.rawJson.name)}, 256)) THEN 'updated'
				WHEN ${stgPetaBlSubGiat.syncedHash} = hex(sha3(${sql.raw(stgPetaBlSubGiat.rawJson.name)}, 256)) THEN 'synced'
				ELSE coalesce(${stgPetaBlSubGiat.status}, 'new')
			END`
		})
		.where(and(...conditions))
		.run();

	sendProcess.success('Berhasil compare Belanja Sub Kegiatan', 'compareBlSubGiat');
	return { rowsAffected: res.rowsAffected };
};
