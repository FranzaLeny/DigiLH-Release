import { apiFetch } from '@electron/fetchers/api';
import { uuidV7FromNumberId } from '@electron/utils/id-generator';
import { buildStatusCondition, type CommonSyncParams } from '@electron/utils/staging-filter';
import {
	SyncMapSumberDanaTahunSchema,
	SyncSumberDanaSchema
} from '@electron/validator/perencanaan/sumber-dana';
import { getAppConfig } from '@shared/utils/app-config';
import { and, eq, gt, inArray, lte, type SQL, sql } from 'drizzle-orm';
import type z from 'zod';

import { db } from '../../db/connection';
import { stgRiMapSumberDanaTahun, stgRiSumberDana } from '../../db/schema/staging-ri';
import { sipdRiFetch } from '../../fetchers/sipd-ri';
import { sendProcess } from '../../utils/logger';

export interface ScrapeSumberDanaParams {
	tahun: number;
}

export const scrapeSumberDana = async (params: ScrapeSumberDanaParams) => {
	const { tahun } = params;
	const { id_daerah: idDaerah, batch_size: batchSize } = getAppConfig();

	sendProcess.start(params, 'scrapeSumberDana');

	const res = await sipdRiFetch.post({
		route: 'listSumberDana',
		tahun,
		id_daerah: idDaerah,
		length: 10000,
		start: 0,
		deleted_data: false
	});

	const items = res?.data?.data || [];
	if (!Array.isArray(items) || items.length === 0) {
		throw new Error('Tidak ada data Sumber Dana yang didapat.');
	}

	const insertValues = items.map((item) => ({
		idDana: item.id_dana,
		kode: item.kode_dana || '',
		nama: item.nama_dana || '',
		status: 'new',
		rawJson: JSON.stringify(item)
	}));

	await db.transaction(async (tx) => {
		for (let i = 0; i < insertValues.length; i += batchSize) {
			sendProcess.progress(
				'scrapeSumberDana',
				Math.min(i + batchSize, insertValues.length),
				insertValues.length
			);
			const chunk = insertValues.slice(i, i + batchSize);
			const mapChunk = chunk.map((item) => ({
				tahun,
				idDana: item.idDana,
				status: item.status,
				rawJson: JSON.stringify({ id_sumber_dana: item.idDana, tahun }),
				fetchedAt: Date.now()
			}));
			await tx
				.insert(stgRiSumberDana)
				.values(chunk)
				.onConflictDoUpdate({
					target: stgRiSumberDana.idDana,
					set: {
						kode: sql`excluded.${sql.raw(stgRiSumberDana.kode.name)}`,
						nama: sql`excluded.${sql.raw(stgRiSumberDana.nama.name)}`,
						status: 'updated',
						rawJson: sql`excluded.${sql.raw(stgRiSumberDana.rawJson.name)}`,
						fetchedAt: sql`excluded.${sql.raw(stgRiSumberDana.fetchedAt.name)}`
					}
				})
				.run();
			await tx
				.insert(stgRiMapSumberDanaTahun)
				.values(mapChunk)
				.onConflictDoUpdate({
					target: [stgRiMapSumberDanaTahun.tahun, stgRiMapSumberDanaTahun.idDana],
					set: {
						status: 'updated',
						rawJson: sql`excluded.${sql.raw(stgRiMapSumberDanaTahun.rawJson.name)}`,
						fetchedAt: sql`excluded.${sql.raw(stgRiMapSumberDanaTahun.fetchedAt.name)}`
					}
				})
				.run();
		}
	});

	sendProcess.success(items.length, 'scrapeSumberDana');
	return { count: items.length };
};

export type SyncSumberDanaParams = CommonSyncParams;

export const syncSumberDana = async (params: SyncSumberDanaParams) => {
	sendProcess.start(params, 'syncSumberDana');
	const { tahun: tahunParam, status: statusFilter, ids } = params;
	const { sync_size } = getAppConfig();
	const tahun = tahunParam ?? new Date().getFullYear();
	let lastId = 0;
	let count = 0;

	const baseCondition: (SQL<unknown> | undefined)[] = [eq(stgRiMapSumberDanaTahun.tahun, tahun)];
	if (ids && ids.length > 0) {
		baseCondition.push(inArray(stgRiSumberDana.id, ids));
	}
	const statusCond = buildStatusCondition(stgRiSumberDana.status, statusFilter);
	if (statusCond) baseCondition.push(statusCond);

	const [countDanaRes] = await db
		.select({ total: sql<number>`count(*)` })
		.from(stgRiSumberDana)
		.innerJoin(
			stgRiMapSumberDanaTahun,
			and(
				eq(stgRiSumberDana.idDana, stgRiMapSumberDanaTahun.idDana),
				eq(stgRiMapSumberDanaTahun.tahun, tahun)
			)
		)
		.where(and(...baseCondition));

	const baseMapCondition: (SQL<unknown> | undefined)[] = [eq(stgRiMapSumberDanaTahun.tahun, tahun)];
	const mapStatusCond = buildStatusCondition(stgRiMapSumberDanaTahun.status, statusFilter);
	if (mapStatusCond) baseMapCondition.push(mapStatusCond);

	const [countMapRes] = await db
		.select({ total: sql<number>`count(*)` })
		.from(stgRiMapSumberDanaTahun)
		.where(and(...baseMapCondition));

	const totalDana = countDanaRes?.total ?? 0;
	const totalMap = countMapRes?.total ?? 0;
	const grandTotal = totalDana + totalMap;

	// 1. Sync Sumber Dana
	while (true) {
		const condition: (SQL<unknown> | undefined)[] = [
			...baseCondition,
			gt(stgRiSumberDana.id, lastId)
		];

		const data = await db
			.select({ id: stgRiSumberDana.id, rawJson: stgRiSumberDana.rawJson })
			.from(stgRiSumberDana)
			.innerJoin(
				stgRiMapSumberDanaTahun,
				and(
					eq(stgRiSumberDana.idDana, stgRiMapSumberDanaTahun.idDana),
					eq(stgRiMapSumberDanaTahun.tahun, tahun)
				)
			)
			.where(and(...condition))
			.orderBy(stgRiSumberDana.id)
			.limit(sync_size);

		if (data.length === 0) {
			break;
		}

		const payload: z.input<typeof SyncSumberDanaSchema>[] = data.map((item) => {
			const doc = JSON.parse(item.rawJson);
			const id = uuidV7FromNumberId(doc.id_dana);
			return {
				id,
				kodeDana: doc.kode_dana || '',
				namaDana: doc.nama_dana || '',
				level: Number(doc.level || 1),
				status: doc.status_aktif !== false ? 1 : 0,
				setInput: doc.set_input ?? 0,
				setKabKota: doc.set_kab_kota ?? 0,
				setProv: doc.set_prov ?? 0,
				sipdId: doc.id_dana,
				sipdDaerahId: doc.id_daerah ?? null,
				sipdJnsDanaId: doc.id_jns_dana ?? null,
				sipdTypeDanaId: doc.id_type_dana ?? null
			};
		});

		const validData = SyncSumberDanaSchema.array().parse(payload);

		const res = await apiFetch.sync({ route: 'syncSumberDana', payload: validData });
		count += res.length;
		sendProcess.progress('syncSumberDana', count, grandTotal);

		const maxId = data.at(-1)?.id ?? 0;
		await db
			.update(stgRiSumberDana)
			.set({
				syncedHash: sql`hex(sha3(${sql.raw(stgRiSumberDana.rawJson.name)}, 256))`,
				status: 'synced'
			})
			.where(and(gt(stgRiSumberDana.id, lastId), lte(stgRiSumberDana.id, maxId)));

		lastId = maxId;
	}

	// 2. Sync Map Sumber Dana Tahun
	let lastMapId = 0;
	while (true) {
		const mapCondition: (SQL<unknown> | undefined)[] = [
			...baseMapCondition,
			gt(stgRiMapSumberDanaTahun.id, lastMapId)
		];

		const mapData = await db
			.select({
				id: stgRiMapSumberDanaTahun.id,
				idDana: stgRiMapSumberDanaTahun.idDana,
				tahun: stgRiMapSumberDanaTahun.tahun,
				rawJson: stgRiMapSumberDanaTahun.rawJson
			})
			.from(stgRiMapSumberDanaTahun)
			.where(and(...mapCondition))
			.orderBy(stgRiMapSumberDanaTahun.id)
			.limit(sync_size);

		if (mapData.length === 0) {
			break;
		}

		const mapPayload: z.input<typeof SyncMapSumberDanaTahunSchema>[] = mapData.map((item) => ({
			tahun: item.tahun,
			sumberDanaId: uuidV7FromNumberId(item.idDana)
		}));

		const validMapData = SyncMapSumberDanaTahunSchema.array().parse(mapPayload);
		const mapRes = await apiFetch.sync({ route: 'syncMapSumberDanaTahun', payload: validMapData });
		count += mapRes.length;
		sendProcess.progress('syncSumberDana', count, grandTotal);

		const maxMapId = mapData.at(-1)?.id ?? 0;
		await db
			.update(stgRiMapSumberDanaTahun)
			.set({
				syncedHash: sql`hex(sha3(${sql.raw(stgRiMapSumberDanaTahun.rawJson.name)}, 256))`,
				status: 'synced'
			})
			.where(
				and(gt(stgRiMapSumberDanaTahun.id, lastMapId), lte(stgRiMapSumberDanaTahun.id, maxMapId))
			);

		lastMapId = maxMapId;
	}

	sendProcess.success(`Berhasil sync ${count} sumber dana & mapping tahun`, 'syncSumberDana');
	return { rowsAffected: count };
};

export type CompareSumberDanaParams = { tahun?: number };

export const compareSumberDana = async (params: CompareSumberDanaParams) => {
	sendProcess.start(params, 'compareSumberDana');
	const resDana = await db
		.update(stgRiSumberDana)
		.set({
			status: sql`CASE 
				WHEN ${sql.raw(stgRiSumberDana.syncedHash.name)} IS NULL THEN 'new'
				WHEN ${sql.raw(stgRiSumberDana.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiSumberDana.syncedHash.name)} != hex(sha3(${sql.raw(stgRiSumberDana.rawJson.name)}, 256)) THEN 'updated'
				WHEN ${sql.raw(stgRiSumberDana.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiSumberDana.syncedHash.name)} = hex(sha3(${sql.raw(stgRiSumberDana.rawJson.name)}, 256)) THEN 'synced'
				ELSE ${sql.raw(stgRiSumberDana.status.name)}
			END`
		})
		.run();

	const resMap = await db
		.update(stgRiMapSumberDanaTahun)
		.set({
			status: sql`CASE 
				WHEN ${sql.raw(stgRiMapSumberDanaTahun.syncedHash.name)} IS NULL THEN 'new'
				WHEN ${sql.raw(stgRiMapSumberDanaTahun.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiMapSumberDanaTahun.syncedHash.name)} != hex(sha3(${sql.raw(stgRiMapSumberDanaTahun.rawJson.name)}, 256)) THEN 'updated'
				WHEN ${sql.raw(stgRiMapSumberDanaTahun.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiMapSumberDanaTahun.syncedHash.name)} = hex(sha3(${sql.raw(stgRiMapSumberDanaTahun.rawJson.name)}, 256)) THEN 'synced'
				ELSE ${sql.raw(stgRiMapSumberDanaTahun.status.name)}
			END`
		})
		.run();

	sendProcess.success('Berhasil compare sumber dana dan map tahun', 'compareSumberDana');
	return { rowsAffected: (resDana.rowsAffected || 0) + (resMap.rowsAffected || 0) };
};
