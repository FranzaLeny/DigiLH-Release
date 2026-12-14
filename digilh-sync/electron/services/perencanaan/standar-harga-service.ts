import { apiFetch } from '@electron/fetchers/api';
import { uuidV7FromNumberId } from '@electron/utils/id-generator';
import { buildStatusCondition, type CommonSyncParams } from '@electron/utils/staging-filter';
import {
	SyncMapStandarHargaAkunSchema,
	SyncStandarHargaSchema
} from '@electron/validator/perencanaan/standar-harga';
import { getAppConfig } from '@shared/utils/app-config';
import { tipeToKelompok } from '@shared/utils/standar-harga';
import { and, eq, exists, gt, inArray, lte, type SQL, sql } from 'drizzle-orm';
import type z from 'zod';

import { db } from '../../db/connection';
import { stgRiStandarHarga, stgRiStandarHargaAkun } from '../../db/schema/staging-ri';
import { sipdRiFetch } from '../../fetchers/sipd-ri';
import { sendProcess } from '../../utils/logger';

export interface ScrapeStandarHargaParams {
	tahun: number;
	tipe?: 'SSH' | 'HSPK' | 'ASB' | 'SBU' | 'ALL';
}

export const scrapeStandarHarga = async (params: ScrapeStandarHargaParams) => {
	const { tahun, tipe = 'SSH' } = params;
	const { id_daerah: idDaerah, batch_size: batchSize } = getAppConfig();

	sendProcess.start(params, 'scrapeStandarHarga');

	const tipesToScrap = tipe === 'ALL' ? (['SSH', 'HSPK', 'ASB', 'SBU'] as const) : ([tipe] as const);

	let totalScraped = 0;

	for (const currentTipe of tipesToScrap) {
		const kelompok = tipeToKelompok(currentTipe);
		try {
			const res = await sipdRiFetch.post({
				route: 'standarHargaExportExcel',
				tahun,
				id_daerah: idDaerah,
				kelompok,
				tipe: currentTipe,
				timeout: 15000
			});

			const items = res?.data || [];
			if (!Array.isArray(items) || items.length === 0) {
				continue;
			}

			await db.transaction(async (tx) => {
				for (let i = 0; i < items.length; i += batchSize) {
					sendProcess.progress(
						'scrapeStandarHarga',
						Math.min(i + batchSize, items.length),
						items.length
					);
					const chunk = items.slice(i, i + batchSize);
					const chuckMapAkun: (typeof stgRiStandarHargaAkun.$inferInsert)[] = [];
					const insertValues: (typeof stgRiStandarHarga.$inferInsert)[] = chunk.map((item) => {
						const { id_standar_harga: idHarga, id_akun, ...rest } = item;
						const listAkun =
							id_akun
								?.split(',')
								.map((d) => Number(d.trim()))
								.filter((v) => !Number.isNaN(v)) || [];
						if (Array.isArray(listAkun)) {
							for (const idAkun of listAkun) {
								chuckMapAkun.push({
									idHarga,
									idAkun,
									status: 'new',
									rawJson: JSON.stringify({ tahun, id_akun })
								});
							}
						}
						return {
							tahun,
							idHarga,
							kode: item.kode_standar_harga || '',
							nama: item.nama_standar_harga || '',
							tipe: currentTipe,
							harga: item.harga || 0,
							status: 'new',
							rawJson: JSON.stringify({ ...rest, kelompok }) //id_akun, kode_akun
						};
					});
					if (chuckMapAkun.length) {
						await tx
							.insert(stgRiStandarHargaAkun)
							.values(chuckMapAkun)
							.onConflictDoUpdate({
								target: [stgRiStandarHargaAkun.idAkun, stgRiStandarHargaAkun.idHarga],
								set: {
									idAkun: sql`excluded.${sql.raw(stgRiStandarHargaAkun.idAkun.name)}`,
									idHarga: sql`excluded.${sql.raw(stgRiStandarHargaAkun.idHarga.name)}`,
									status: 'updated',
									rawJson: sql`excluded.${sql.raw(stgRiStandarHargaAkun.rawJson.name)}`
								}
							})
							.run();
					}
					await tx
						.insert(stgRiStandarHarga)
						.values(insertValues)
						.onConflictDoUpdate({
							target: [stgRiStandarHarga.tahun, stgRiStandarHarga.idHarga, stgRiStandarHarga.tipe],
							set: {
								tahun: sql`excluded.${sql.raw(stgRiStandarHarga.tahun.name)}`,
								kode: sql`excluded.${sql.raw(stgRiStandarHarga.kode.name)}`,
								nama: sql`excluded.${sql.raw(stgRiStandarHarga.nama.name)}`,
								tipe: sql`excluded.${sql.raw(stgRiStandarHarga.tipe.name)}`,
								harga: sql`excluded.${sql.raw(stgRiStandarHarga.harga.name)}`,
								status: 'updated',
								rawJson: sql`excluded.${sql.raw(stgRiStandarHarga.rawJson.name)}`,
								fetchedAt: sql`excluded.${sql.raw(stgRiStandarHarga.fetchedAt.name)}`
							}
						})
						.run();
				}
			});

			totalScraped += items.length;
		} catch (err: unknown) {
			if (tipe !== 'ALL') throw err;
		}
	}

	if (totalScraped === 0 && tipe !== 'ALL') {
		throw new Error(`Tidak ada data Standar Harga (${tipe}) yang didapat.`);
	}

	sendProcess.success(totalScraped, 'scrapeStandarHarga');
	return { count: totalScraped };
};

export type SyncStandarHargaParams = CommonSyncParams & { tipe?: string };

export const syncStandarHarga = async (params: SyncStandarHargaParams) => {
	sendProcess.start(params, 'syncStandarHarga');
	const { tahun: tahunParam, tipe, status: statusFilter, ids } = params;
	const { sync_size } = getAppConfig();
	const tahun = tahunParam ?? new Date().getFullYear();
	let lastId = 0;
	let count = 0;
	let countMap = 0;

	const baseCondition: (SQL<unknown> | undefined)[] = [eq(stgRiStandarHarga.tahun, tahun)];
	if (tipe && tipe !== 'ALL') baseCondition.push(eq(stgRiStandarHarga.tipe, tipe.toUpperCase()));
	if (ids && ids.length > 0) {
		baseCondition.push(inArray(stgRiStandarHarga.id, ids));
	}
	const statusCond = buildStatusCondition(stgRiStandarHarga.status, statusFilter);
	if (statusCond) baseCondition.push(statusCond);

	const [countHargaRes] = await db
		.select({ total: sql<number>`count(*)` })
		.from(stgRiStandarHarga)
		.where(and(...baseCondition));

	const baseMapCondition: (SQL<unknown> | undefined)[] = [];
	const mapStatusCond = buildStatusCondition(stgRiStandarHargaAkun.status, statusFilter);
	if (mapStatusCond) baseMapCondition.push(mapStatusCond);
	if (tipe && tipe !== 'ALL')
		baseMapCondition.push(
			exists(
				db
					.select()
					.from(stgRiStandarHarga)
					.where(
						and(
							eq(stgRiStandarHarga.idHarga, stgRiStandarHargaAkun.idHarga),
							eq(stgRiStandarHarga.tahun, tahun),
							eq(stgRiStandarHarga.tipe, tipe.toUpperCase())
						)
					)
			)
		);

	const [countMapRes] = await db
		.select({ total: sql<number>`count(*)` })
		.from(stgRiStandarHargaAkun)
		.where(baseMapCondition.length > 0 ? and(...baseMapCondition) : undefined);

	const totalHarga = countHargaRes?.total ?? 0;
	const totalMap = countMapRes?.total ?? 0;
	const grandTotal = totalHarga + totalMap;

	// 1. Sync Standar Harga
	while (true) {
		const condition: (SQL<unknown> | undefined)[] = [
			...baseCondition,
			gt(stgRiStandarHarga.id, lastId)
		];

		const data = await db
			.select()
			.from(stgRiStandarHarga)
			.where(and(...condition))
			.orderBy(stgRiStandarHarga.id)
			.limit(sync_size);

		if (data.length === 0) {
			break;
		}

		const payload: z.input<typeof SyncStandarHargaSchema>[] = data.map((item) => {
			const doc = JSON.parse(item.rawJson);
			const id = uuidV7FromNumberId(doc.id_standar_harga || item.idHarga);
			const tipeStr = item.tipe || doc.tipe || 'SSH';
			const kelompokNum = doc.kelompok || tipeToKelompok(tipeStr);
			let spek: string | null = null;
			if (doc.spek && doc.spek.trim().length > 0) spek = doc.spek.trim();
			if (doc.spek === '-') spek = null;
			if (doc.spek === 'NaN') spek = null;
			return {
				id,
				harga: Number(item.harga || 0),
				kelompok: kelompokNum,
				kodeKelStandarHarga: doc.kode_kel_standar_harga || item.nama || '-',
				kodeStandarHarga: doc.kode_standar_harga || item.kode || '',
				namaKelStandarHarga: doc.nama_kel_standar_harga || item.kode || '-',
				namaStandarHarga: doc.nama_standar_harga || item.nama || '',
				nilaiTkdn: doc.nilai_tkdn ? Number(doc.nilai_tkdn) : 0,
				satuan: doc.satuan || '',
				tahun: Number(item.tahun),
				tipeStandarHarga: tipeStr,
				status: 1,
				isPdn: doc.is_pdn ?? 1,
				isSipd: 1,
				spek,
				sipdId: item.idHarga,
				sipdDaerahId: doc.id_daerah ? Number(doc.id_daerah) : null,
				sipdKelStandarHargaId: doc.id_kel_standar_harga ?? null
			};
		});

		const validData = SyncStandarHargaSchema.array().parse(payload);

		const res = await apiFetch.sync({ route: 'syncStandarHarga', payload: validData });
		count += res.length;
		sendProcess.progress('syncStandarHarga', count + countMap, grandTotal);

		const maxId = data.at(-1)?.id ?? 0;
		await db
			.update(stgRiStandarHarga)
			.set({
				syncedHash: sql`hex(sha3(${sql.raw(stgRiStandarHarga.rawJson.name)}, 256))`,
				status: 'synced'
			})
			.where(and(gt(stgRiStandarHarga.id, lastId), lte(stgRiStandarHarga.id, maxId)));

		lastId = maxId;
	}

	// 2. Sync Map Standar Harga Akun
	let lastMapId = 0;
	while (true) {
		const mapCondition: (SQL<unknown> | undefined)[] = [
			...baseMapCondition,
			gt(stgRiStandarHargaAkun.id, lastMapId)
		];
		const mapData = await db
			.select({
				id: stgRiStandarHargaAkun.id,
				idHarga: stgRiStandarHargaAkun.idHarga,
				idAkun: stgRiStandarHargaAkun.idAkun,
				rawJson: stgRiStandarHargaAkun.rawJson
			})
			.from(stgRiStandarHargaAkun)
			// .innerJoin(stgRiStandarHarga, eq(stgRiStandarHarga.idHarga, stgRiStandarHargaAkun.idHarga))
			.where(and(...mapCondition))
			.orderBy(stgRiStandarHargaAkun.id)
			.limit(sync_size);

		if (mapData.length === 0) {
			break;
		}

		const mapPayload: z.input<typeof SyncMapStandarHargaAkunSchema>[] = mapData.map((item) => {
			const idHarga = uuidV7FromNumberId(item.idHarga);
			const idAkun = uuidV7FromNumberId(item.idAkun);
			return { standarHargaId: idHarga, akunId: idAkun };
		});

		const validMapData = SyncMapStandarHargaAkunSchema.array().parse(mapPayload);
		await apiFetch.sync({ route: 'syncMapStandarHargaAkun', payload: validMapData });
		countMap += validMapData.length;
		sendProcess.progress('syncStandarHarga', count + countMap, grandTotal);

		const maxMapId = mapData.at(-1)?.id ?? 0;
		await db
			.update(stgRiStandarHargaAkun)
			.set({
				syncedHash: sql`hex(sha3(${sql.raw(stgRiStandarHargaAkun.rawJson.name)}, 256))`,
				status: 'synced'
			})
			.where(and(gt(stgRiStandarHargaAkun.id, lastMapId), lte(stgRiStandarHargaAkun.id, maxMapId)));

		lastMapId = maxMapId;
	}

	sendProcess.success(
		`Berhasil sync ${count} standar harga & ${countMap} mapping akun`,
		'syncStandarHarga'
	);
	return { rowsAffected: count };
};

export type CompareStandarHargaParams = { tahun?: number; tipe?: string };

export const compareStandarHarga = async (params: CompareStandarHargaParams) => {
	sendProcess.start(params, 'compareStandarHarga');
	const { tahun, tipe } = params;
	const conditionsHarga: SQL[] = [];
	if (tahun) conditionsHarga.push(eq(stgRiStandarHarga.tahun, tahun));
	if (tipe && tipe !== 'ALL') conditionsHarga.push(eq(stgRiStandarHarga.tipe, tipe.toUpperCase()));

	const hargaQuery = db.update(stgRiStandarHarga).set({
		status: sql`CASE 
			WHEN ${sql.raw(stgRiStandarHarga.syncedHash.name)} IS NULL THEN 'new'
			WHEN ${sql.raw(stgRiStandarHarga.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiStandarHarga.syncedHash.name)} != hex(sha3(${sql.raw(stgRiStandarHarga.rawJson.name)}, 256)) THEN 'updated'
			WHEN ${sql.raw(stgRiStandarHarga.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiStandarHarga.syncedHash.name)} = hex(sha3(${sql.raw(stgRiStandarHarga.rawJson.name)}, 256)) THEN 'synced'
			ELSE ${sql.raw(stgRiStandarHarga.status.name)}
		END`
	});

	const resHarga =
		conditionsHarga.length > 0
			? await hargaQuery.where(and(...conditionsHarga)).run()
			: await hargaQuery.run();

	const resAkun = await db
		.update(stgRiStandarHargaAkun)
		.set({
			status: sql`CASE 
				WHEN ${sql.raw(stgRiStandarHargaAkun.syncedHash.name)} IS NULL THEN 'new'
				WHEN ${sql.raw(stgRiStandarHargaAkun.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiStandarHargaAkun.syncedHash.name)} != hex(sha3(${sql.raw(stgRiStandarHargaAkun.rawJson.name)}, 256)) THEN 'updated'
				WHEN ${sql.raw(stgRiStandarHargaAkun.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiStandarHargaAkun.syncedHash.name)} = hex(sha3(${sql.raw(stgRiStandarHargaAkun.rawJson.name)}, 256)) THEN 'synced'
				ELSE ${sql.raw(stgRiStandarHargaAkun.status.name)}
			END`
		})
		.run();

	sendProcess.success('Berhasil compare standar harga dan map akun', 'compareStandarHarga');
	return { rowsAffected: (resHarga.rowsAffected || 0) + (resAkun.rowsAffected || 0) };
};
