import { apiFetch } from '@electron/fetchers/api';
import {
	generateIdDaerahKabKota,
	generateRkaPendapatanId,
	generateRkaSkpdId,
	uuidV7FromNumberId
} from '@electron/utils/id-generator';
import { buildStatusCondition, type CommonSyncParams } from '@electron/utils/staging-filter';
import { SyncRkaPendapatanSchema } from '@electron/validator/perencanaan/rka-pendapatan';
import type { ListPendapatanByUnitSipd } from '@shared/types/sipd-perencanaan/rka/pendapatan';
import { getAppConfig } from '@shared/utils/app-config';
import { and, eq, gt, inArray, lte, type SQL, sql } from 'drizzle-orm';
import type z from 'zod';

import { db } from '../../../db/connection';
import { stgRiRkaPendapatan, stgRiRkaSkpd } from '../../../db/schema/staging-ri';
import { sipdRiFetch } from '../../../fetchers/sipd-ri';
import { sendProcess } from '../../../utils/logger';
import { getJadwalAktifSipd } from './rka-jadwal-service';

export interface ScrapeRkaPendapatanParams {
	tahun: number;
	idUnit?: number | null;
	idJadwal?: number;
	idSubSkpd?: number;
	idSkpd?: number;
}

// Scrap RKA Pendapatan
export const scrapeRkaPendapatan = async (
	params: ScrapeRkaPendapatanParams
): Promise<{ count: number }> => {
	const { tahun } = params;
	const { id_daerah: idDaerah, batch_size: batchSize } = getAppConfig();

	sendProcess.start(params, 'scrapeRkaPendapatan');

	const activeJadwal = await getJadwalAktifSipd(tahun);
	if (!activeJadwal?.idJadwal) {
		throw new Error('Tidak ada jadwal anggaran yang aktif di SIPD-RI');
	}
	const idJadwal = activeJadwal.idJadwal;
	const items: ListPendapatanByUnitSipd[] = [];
	const skpds = await db
		.select({ idUnit: stgRiRkaSkpd.idSkpd, nama: stgRiRkaSkpd.nama })
		.from(stgRiRkaSkpd)
		.where(and(eq(stgRiRkaSkpd.tahun, tahun), eq(stgRiRkaSkpd.idJadwal, idJadwal)))
		.all();
	if (!skpds.length) {
		throw new Error('Tidak ada data SKPD');
	}
	for await (const { idUnit } of skpds) {
		const res = await sipdRiFetch.post({
			route: 'listPendapatanByUnit',
			tahun,
			id_daerah: idDaerah,
			id_unit: idUnit
		});
		items.push(...res.data);
	}

	if (!Array.isArray(items) || items.length === 0) {
		throw new Error('Tidak ada data Pendapatan yang didapat.');
	}

	const insertValues = items.map((item) => ({
		idSkpd: item.id_unit,
		idSubSkpd: item.id_unit,
		tahun,
		idJadwal,
		idPendapatan: Number(item.id_pendapatan || item.id_akun),
		status: 'new',
		kode: String(item.kode_akun || ''),
		nama: String(item.nama_akun || ''),
		totalPendapatan: Number(item.total || 0),
		rawJson: JSON.stringify({ ...item, id_jadwal_murni: activeJadwal?.id_jadwal_murni || 0 })
	}));

	await db.transaction(async (tx) => {
		for (let i = 0; i < insertValues.length; i += batchSize) {
			sendProcess.progress(
				'scrapeRkaPendapatan',
				Math.min(i + batchSize, insertValues.length),
				insertValues.length
			);
			const chunk = insertValues.slice(i, i + batchSize);
			await tx
				.insert(stgRiRkaPendapatan)
				.values(chunk)
				.onConflictDoUpdate({
					target: [
						stgRiRkaPendapatan.idSkpd,
						stgRiRkaPendapatan.idSubSkpd,
						stgRiRkaPendapatan.idJadwal,
						stgRiRkaPendapatan.idPendapatan
					],
					set: {
						tahun: sql`excluded.${sql.raw(stgRiRkaPendapatan.tahun.name)}`,
						status: 'updated',
						kode: sql`excluded.${sql.raw(stgRiRkaPendapatan.kode.name)}`,
						nama: sql`excluded.${sql.raw(stgRiRkaPendapatan.nama.name)}`,
						totalPendapatan: sql`excluded.${sql.raw(stgRiRkaPendapatan.totalPendapatan.name)}`,
						rawJson: sql`excluded.${sql.raw(stgRiRkaPendapatan.rawJson.name)}`,
						fetchedAt: sql`excluded.${sql.raw(stgRiRkaPendapatan.fetchedAt.name)}`
					}
				})
				.run();
		}
	});

	sendProcess.success(items.length, 'scrapeRkaPendapatan');
	return { count: items.length };
};

export type SyncRkaPendapatanParams = CommonSyncParams & { idJadwal?: number; idSkpd?: number };

export const syncRkaPendapatan = async (params: SyncRkaPendapatanParams) => {
	sendProcess.start(params, 'syncRkaPendapatan');
	const { tahun: tahunParam, idJadwal, idSkpd, status: statusFilter, ids } = params;
	const { sync_size } = getAppConfig();
	const tahun = tahunParam ?? new Date().getFullYear();
	let lastId = 0;
	let count = 0;

	const baseCondition: (SQL<unknown> | undefined)[] = [eq(stgRiRkaPendapatan.tahun, tahun)];
	if (idJadwal) baseCondition.push(eq(stgRiRkaPendapatan.idJadwal, idJadwal));
	if (idSkpd) baseCondition.push(eq(stgRiRkaPendapatan.idSkpd, idSkpd));
	if (ids && ids.length > 0) {
		baseCondition.push(inArray(stgRiRkaPendapatan.id, ids));
	}
	const statusCond = buildStatusCondition(stgRiRkaPendapatan.status, statusFilter);
	if (statusCond) baseCondition.push(statusCond);

	const [countRes] = await db
		.select({ total: sql<number>`count(*)` })
		.from(stgRiRkaPendapatan)
		.where(and(...baseCondition));
	const total = countRes?.total ?? 0;

	while (true) {
		const condition: (SQL<unknown> | undefined)[] = [
			...baseCondition,
			gt(stgRiRkaPendapatan.id, lastId)
		];

		const data = await db
			.select()
			.from(stgRiRkaPendapatan)
			.where(and(...condition))
			.orderBy(stgRiRkaPendapatan.id)
			.limit(sync_size);

		if (data.length === 0) {
			break;
		}

		const payload: z.input<typeof SyncRkaPendapatanSchema>[] = data.map((item) => {
			const doc = JSON.parse(item.rawJson);
			const id = generateRkaPendapatanId(
				{ id_skpd: item.idSkpd, id_sub_skpd: item.idSubSkpd },
				{ id_jadwal: item.idJadwal, id_pendapatan: item.idPendapatan || doc.id_pendapatan }
			);
			const rkaSkpdId = generateRkaSkpdId(
				{ id_skpd: item.idSkpd, id_sub_skpd: item.idSubSkpd },
				{ id_jadwal: item.idJadwal }
			);
			const jadwalMurniId = doc.id_jadwal_murni ? uuidV7FromNumberId(doc.id_jadwal_murni) : null;
			const hasMurni = !!jadwalMurniId && doc.murni;
			return {
				id,
				tahun: Number(item.tahun),
				daerahId: generateIdDaerahKabKota(doc.id_daerah),
				unitId: uuidV7FromNumberId(item.idSkpd),
				skpdId: uuidV7FromNumberId(item.idSubSkpd || item.idSkpd),
				sipdId: item.idPendapatan || doc.id_pendapatan,
				rkaSkpdId,
				akunId: uuidV7FromNumberId(doc.id_akun || doc.id_pendapatan || item.idPendapatan),
				uraian: doc.uraian || doc.nama_akun || item.nama || '',
				keterangan: doc.keterangan || null,
				volume: Number(doc.volume || 1),
				satuan: doc.satuan || 'Tahun',
				koefisien: doc.koefisien || '1',
				nilai: Number(doc.total || doc.nilai || item.totalPendapatan || 0),
				total: Number(doc.total || item.totalPendapatan || 0),
				jadwalId: uuidV7FromNumberId(item.idJadwal),
				jadwalMurniId,
				koefisienMurni: hasMurni ? doc.satuan || '1 Tahun' : null,
				nilaiMurni: hasMurni ? Number(doc.murni || 0) : null,
				volumeMurni: hasMurni ? Number(doc.volume || 1) : null,
				satuanMurni: hasMurni ? doc.satuan || 'Tahun' : null,
				totalMurni: hasMurni ? Number(doc.murni || 0) : null
			};
		});

		const validData = SyncRkaPendapatanSchema.array().max(sync_size).parse(payload);

		await apiFetch.sync({ route: 'syncRkaPendapatan', payload: validData });

		const maxId = data.at(-1)?.id ?? 0;
		await db
			.update(stgRiRkaPendapatan)
			.set({
				syncedHash: sql`hex(sha3(${sql.raw(stgRiRkaPendapatan.rawJson.name)}, 256))`,
				status: 'synced'
			})
			.where(and(gt(stgRiRkaPendapatan.id, lastId), lte(stgRiRkaPendapatan.id, maxId)));

		lastId = maxId;
		count += data.length;
		sendProcess.progress('syncRkaPendapatan', count, total);
	}

	sendProcess.success('Berhasil sync RKA Pendapatan', 'syncRkaPendapatan');
	return { rowsAffected: count };
};

export type CompareRkaPendapatanParams = { tahun?: number; idJadwal?: number; idSkpd?: number };

export const compareRkaPendapatan = async (params: CompareRkaPendapatanParams) => {
	sendProcess.start(params, 'compareRkaPendapatan');
	const res = await db
		.update(stgRiRkaPendapatan)
		.set({
			status: sql`CASE 
				WHEN ${sql.raw(stgRiRkaPendapatan.syncedHash.name)} IS NULL THEN 'new'
				WHEN ${sql.raw(stgRiRkaPendapatan.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiRkaPendapatan.syncedHash.name)} != hex(sha3(${sql.raw(stgRiRkaPendapatan.rawJson.name)}, 256)) THEN 'updated'
				WHEN ${sql.raw(stgRiRkaPendapatan.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiRkaPendapatan.syncedHash.name)} = hex(sha3(${sql.raw(stgRiRkaPendapatan.rawJson.name)}, 256)) THEN 'synced'
				ELSE ${sql.raw(stgRiRkaPendapatan.status.name)}
			END`
		})
		.run();

	sendProcess.success('Berhasil compare RKA Pendapatan', 'compareRkaPendapatan');
	return { rowsAffected: res.rowsAffected };
};
