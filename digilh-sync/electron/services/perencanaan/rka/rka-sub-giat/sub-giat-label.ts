import { apiFetch } from '@electron/fetchers/api';
import { generateRkaSubGiatId } from '@electron/utils/id-generator';
import { buildStatusCondition, type CommonSyncParams } from '@electron/utils/staging-filter';
import { SyncRkaSubGiatLabelSchema } from '@electron/validator/perencanaan/rka-sub-giat';
import { getAppConfig } from '@shared/utils/app-config';
import { and, eq, gt, inArray, lte, type SQL, sql } from 'drizzle-orm';
import type z from 'zod';

import { db } from '../../../../db/connection';
import {
	stgRiJadwal,
	stgRiRkaSubGiatAktif,
	stgRiRkaSubGiatLabel
} from '../../../../db/schema/staging-ri';
import { sipdRiFetch } from '../../../../fetchers/sipd-ri';
import { sendProcess } from '../../../../utils/logger';
import { getJadwalAktifSipd } from '../rka-jadwal-service';

export interface ScrapeRkaSubGiatLabelParams {
	tahun: number;
	idJadwal?: number;
	idSkpd?: number;
	idSubGiat?: number;
}

export const scrapeRkaSubGiatLabel = async (
	params: ScrapeRkaSubGiatLabelParams
): Promise<{ count: number }> => {
	const { tahun, idJadwal: idJadwalParam, idSkpd: idSkpdParam, idSubGiat } = params;
	const { id_daerah, batch_size: batchSize } = getAppConfig();

	sendProcess.start(params, 'scrapeRkaSubGiatLabel');

	const activeJadwal = await getJadwalAktifSipd(tahun);
	if (!activeJadwal?.idJadwal) {
		throw new Error('Tidak ada jadwal anggaran yang aktif di SIPD-RI');
	}
	const idJadwal = idJadwalParam || activeJadwal.idJadwal;

	// Syarat 1: stgRiJadwal must exist
	const dbJadwal = await db
		.select()
		.from(stgRiJadwal)
		.where(eq(stgRiJadwal.idJadwal, idJadwal))
		.get();
	if (!dbJadwal) {
		throw new Error('Silakan sinkronkan jadwal terlebih dahulu.');
	}

	// Syarat 2: stgRiRkaSubGiatAktif must exist
	const activeSubGiatsConditions: SQL[] = [
		eq(stgRiRkaSubGiatAktif.tahun, tahun),
		eq(stgRiRkaSubGiatAktif.idJadwal, idJadwal)
	];
	if (idSkpdParam) {
		activeSubGiatsConditions.push(eq(stgRiRkaSubGiatAktif.idSkpd, idSkpdParam));
	}
	if (idSubGiat) {
		activeSubGiatsConditions.push(eq(stgRiRkaSubGiatAktif.idSubGiat, idSubGiat));
	}
	const activeSubGiats = await db
		.select()
		.from(stgRiRkaSubGiatAktif)
		.where(and(...activeSubGiatsConditions))
		.all();
	if (activeSubGiats.length === 0) {
		throw new Error('Silakan sinkronkan Sub Kegiatan Aktif terlebih dahulu.');
	}

	const activeSubGiatMap = new Map<number, (typeof activeSubGiats)[0]>();
	for (const sg of activeSubGiats) {
		activeSubGiatMap.set(sg.idSubBl, sg);
	}

	const res = await sipdRiFetch.post({
		route: 'listLabelBlSubGiatByTahunDaerah',
		tahun,
		id_daerah,
		is_anggaran: 1
	});

	const items = res.data || [];
	if (!Array.isArray(items) || items.length === 0) {
		throw new Error('Tidak ada data Label dari API SIPD-RI');
	}

	// Filter data hanya yang id_sub_bl dalam data stgRiRkaSubGiatAktif
	const filteredItems = items.filter((item) => activeSubGiatMap.has(item.id_sub_bl));

	if (filteredItems.length === 0) {
		throw new Error('Tidak ada data Label yang cocok dengan Sub Kegiatan Aktif');
	}

	await db.transaction(async (tx) => {
		for (let i = 0; i < filteredItems.length; i += batchSize) {
			sendProcess.progress(
				'scrapeRkaSubGiatLabel',
				Math.min(i + batchSize, filteredItems.length),
				filteredItems.length
			);
			const chunk = filteredItems.slice(i, i + batchSize).map((item) => {
				const activeSubGiat = activeSubGiatMap.get(item.id_sub_bl)!;
				return {
					idJadwal: activeSubGiat.idJadwal,
					idBidur: activeSubGiat.idBidur,
					idSkpd: activeSubGiat.idSkpd,
					idSubSkpd: activeSubGiat.idSubSkpd,
					idSubGiat: activeSubGiat.idSubGiat,
					idSubBl: item.id_sub_bl || activeSubGiat.idSubBl,
					idLabelBl: item.id_label_bl,
					idLabelProv: item.id_label_prov || 0,
					idLabelKokab: item.id_label_kokab || 0,
					idLabelPusat: item.id_label_pusat || 0,
					status: 'new',
					rawJson: JSON.stringify(item)
				};
			});
			await tx
				.insert(stgRiRkaSubGiatLabel)
				.values(chunk)
				.onConflictDoUpdate({
					target: [
						stgRiRkaSubGiatLabel.idBidur,
						stgRiRkaSubGiatLabel.idSkpd,
						stgRiRkaSubGiatLabel.idSubSkpd,
						stgRiRkaSubGiatLabel.idJadwal,
						stgRiRkaSubGiatLabel.idSubGiat,
						stgRiRkaSubGiatLabel.idLabelBl
					],
					set: {
						idSubBl: sql`excluded.${sql.raw(stgRiRkaSubGiatLabel.idSubBl.name)}`,
						idLabelProv: sql`excluded.${sql.raw(stgRiRkaSubGiatLabel.idLabelProv.name)}`,
						idLabelKokab: sql`excluded.${sql.raw(stgRiRkaSubGiatLabel.idLabelKokab.name)}`,
						idLabelPusat: sql`excluded.${sql.raw(stgRiRkaSubGiatLabel.idLabelPusat.name)}`,
						rawJson: sql`excluded.${sql.raw(stgRiRkaSubGiatLabel.rawJson.name)}`,
						fetchedAt: sql`excluded.${sql.raw(stgRiRkaSubGiatLabel.fetchedAt.name)}`,
						status: 'updated'
					}
				})
				.run();
		}
	});

	sendProcess.success(filteredItems.length, 'scrapeRkaSubGiatLabel');
	return { count: filteredItems.length };
};

export type SyncRkaSubGiatLabelParams = CommonSyncParams & {
	idJadwal?: number;
	idSkpd?: number;
	idSubGiat?: number;
};

export const syncRkaSubGiatLabel = async (params: SyncRkaSubGiatLabelParams) => {
	sendProcess.start(params, 'syncRkaSubGiatLabel');
	const { idJadwal, idSkpd, idSubGiat, status: statusFilter, ids } = params;
	const { sync_size } = getAppConfig();
	let lastId = 0;
	let count = 0;

	const baseCondition: (SQL<unknown> | undefined)[] = [];
	if (idJadwal) baseCondition.push(eq(stgRiRkaSubGiatLabel.idJadwal, idJadwal));
	if (idSkpd) baseCondition.push(eq(stgRiRkaSubGiatLabel.idSkpd, idSkpd));
	if (idSubGiat) baseCondition.push(eq(stgRiRkaSubGiatLabel.idSubGiat, idSubGiat));
	if (ids && ids.length > 0) {
		baseCondition.push(inArray(stgRiRkaSubGiatLabel.id, ids));
	}
	const statusCond = buildStatusCondition(stgRiRkaSubGiatLabel.status, statusFilter);
	if (statusCond) baseCondition.push(statusCond);

	const [countRes] = await db
		.select({ total: sql<number>`count(*)` })
		.from(stgRiRkaSubGiatLabel)
		.where(baseCondition.length > 0 ? and(...baseCondition) : undefined);
	const total = countRes?.total ?? 0;

	while (true) {
		const condition: (SQL<unknown> | undefined)[] = [
			...baseCondition,
			gt(stgRiRkaSubGiatLabel.id, lastId)
		];

		const data = await db
			.select()
			.from(stgRiRkaSubGiatLabel)
			.where(and(...condition))
			.orderBy(stgRiRkaSubGiatLabel.id)
			.limit(sync_size);

		if (data.length === 0) {
			break;
		}

		const payload: z.input<typeof SyncRkaSubGiatLabelSchema>[] = data.map((item) => {
			const doc = JSON.parse(item.rawJson);
			const rkaSubGiatId = generateRkaSubGiatId(
				{ id_skpd: item.idSkpd, id_sub_skpd: item.idSubSkpd },
				{ id_jadwal: item.idJadwal, id_sub_giat: item.idSubGiat }
			);
			const id = generateRkaSubGiatId(
				{ id_skpd: item.idSkpd, id_sub_skpd: item.idSubSkpd },
				{ id_jadwal: item.idJadwal, id_sub_giat: item.idSubGiat, suffix: item.idLabelBl }
			);

			return {
				id,
				rkaSubGiatId,
				namaLabelPusat: doc.nama_label_pusat || null,
				namaLabelProv: doc.nama_label_prov || null,
				namaLabelKabKota: doc.nama_label_kokab || doc.nama_label_kab_kota || null,
				sipdId: item.idLabelBl || 0,
				sipdLabelPusatId: doc.id_label_pusat || 0,
				sipdLabelProvId: doc.id_label_prov || 0,
				sipdLabelKabKotaId: doc.id_label_kokab || 0
			};
		});

		const validData = SyncRkaSubGiatLabelSchema.array().parse(payload);

		await apiFetch.sync({ route: 'syncRkaSubGiatLabel', payload: validData });

		const maxId = data.at(-1)?.id ?? 0;
		await db
			.update(stgRiRkaSubGiatLabel)
			.set({
				syncedHash: sql`hex(sha3(${sql.raw(stgRiRkaSubGiatLabel.rawJson.name)}, 256))`,
				status: 'synced'
			})
			.where(and(gt(stgRiRkaSubGiatLabel.id, lastId), lte(stgRiRkaSubGiatLabel.id, maxId)));

		lastId = maxId;
		count += data.length;
		sendProcess.progress('syncRkaSubGiatLabel', count, total);
	}

	sendProcess.success('Berhasil sync RKA Sub Kegiatan Label', 'syncRkaSubGiatLabel');
	return { rowsAffected: count };
};

export type CompareRkaSubGiatLabelParams = {
	tahun?: number;
	idJadwal?: number;
	idSkpd?: number;
	idSubGiat?: number;
};

export const compareRkaSubGiatLabel = async (params: CompareRkaSubGiatLabelParams) => {
	sendProcess.start(params, 'compareRkaSubGiatLabel');
	const { idJadwal, idSkpd, idSubGiat } = params;
	const conditions: SQL[] = [];
	if (idJadwal) conditions.push(eq(stgRiRkaSubGiatLabel.idJadwal, idJadwal));
	if (idSkpd) conditions.push(eq(stgRiRkaSubGiatLabel.idSkpd, idSkpd));
	if (idSubGiat) conditions.push(eq(stgRiRkaSubGiatLabel.idSubGiat, idSubGiat));

	const baseQuery = db.update(stgRiRkaSubGiatLabel).set({
		status: sql`CASE 
				WHEN ${sql.raw(stgRiRkaSubGiatLabel.syncedHash.name)} IS NULL THEN 'new'
				WHEN ${sql.raw(stgRiRkaSubGiatLabel.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiRkaSubGiatLabel.syncedHash.name)} != hex(sha3(${sql.raw(stgRiRkaSubGiatLabel.rawJson.name)}, 256)) THEN 'updated'
				WHEN ${sql.raw(stgRiRkaSubGiatLabel.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiRkaSubGiatLabel.syncedHash.name)} = hex(sha3(${sql.raw(stgRiRkaSubGiatLabel.rawJson.name)}, 256)) THEN 'synced'
				ELSE ${sql.raw(stgRiRkaSubGiatLabel.status.name)}
			END`
	});

	const res =
		conditions.length > 0 ? await baseQuery.where(and(...conditions)).run() : await baseQuery.run();

	sendProcess.success('Berhasil compare RKA Sub Kegiatan Label', 'compareRkaSubGiatLabel');
	return { rowsAffected: res.rowsAffected };
};
