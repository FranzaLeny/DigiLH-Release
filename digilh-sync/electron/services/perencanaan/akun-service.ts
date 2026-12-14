import { apiFetch } from '@electron/fetchers/api';
import { uuidV7FromNumberId } from '@electron/utils/id-generator';
import { buildStatusCondition, type CommonSyncParams } from '@electron/utils/staging-filter';
import { SyncAkunSchema, SyncMapAkunTahunSchema } from '@electron/validator/perencanaan/akun';
import { getAppConfig } from '@shared/utils/app-config';
import { and, eq, gt, inArray, lte, type SQL, sql } from 'drizzle-orm';
import type z from 'zod';

import { db } from '../../db/connection';
import { stgRiAkun, stgRiMapAkunTahun } from '../../db/schema/staging-ri';
import { sipdRiFetch } from '../../fetchers/sipd-ri';
import { sendProcess } from '../../utils/logger';

export interface ScrapeAkunParams {
	tahun: number;
}

export const scrapeAkun = async (params: ScrapeAkunParams): Promise<{ count: number }> => {
	const { tahun } = params;
	const { id_daerah: idDaerah, batch_size } = getAppConfig();

	sendProcess.start(params, 'scrapeAkun');

	const res = await sipdRiFetch.post({
		route: 'listAkun',
		tahun,
		id_daerah: idDaerah,
		length: 100000,
		start: 0,
		deleted_data: false
	});

	const items = res?.data?.data || [];
	if (!Array.isArray(items) || items.length === 0) {
		throw new Error('Tidak ada data Master Akun yang didapat.');
	}

	const insertValues = items.map((item) => {
		const { tahun: _, ...rest } = item;
		return {
			idAkun: Number(item.id_akun),
			kode: item.kode_akun || '',
			nama: item.nama_akun || '',
			status: 'new',
			rawJson: JSON.stringify(rest)
		};
	});

	await db.transaction(async (tx) => {
		for (let i = 0; i < insertValues.length; i += batch_size) {
			sendProcess.progress(
				'scrapeAkun',
				Math.min(i + batch_size, insertValues.length),
				insertValues.length
			);
			const chunk = insertValues.slice(i, i + batch_size);
			const mapChunk = chunk.map((item) => ({
				tahun,
				idAkun: item.idAkun,
				status: item.status,
				rawJson: JSON.stringify({ id_akun: item.idAkun, tahun }),
				fetchedAt: Date.now()
			}));
			await tx
				.insert(stgRiAkun)
				.values(chunk)
				.onConflictDoUpdate({
					target: [stgRiAkun.idAkun],
					set: {
						kode: sql`excluded.${sql.raw(stgRiAkun.kode.name)}`,
						nama: sql`excluded.${sql.raw(stgRiAkun.nama.name)}`,
						status: 'updated',
						rawJson: sql`excluded.${sql.raw(stgRiAkun.rawJson.name)}`,
						fetchedAt: sql`excluded.${sql.raw(stgRiAkun.fetchedAt.name)}`
					}
				})
				.run();
			await tx
				.insert(stgRiMapAkunTahun)
				.values(mapChunk)
				.onConflictDoUpdate({
					target: [stgRiMapAkunTahun.idAkun, stgRiMapAkunTahun.tahun],
					set: {
						status: 'updated',
						rawJson: sql`excluded.${sql.raw(stgRiMapAkunTahun.rawJson.name)}`,
						fetchedAt: sql`excluded.${sql.raw(stgRiMapAkunTahun.fetchedAt.name)}`
					}
				})
				.run();
		}
	});

	sendProcess.success(items.length, 'scrapeAkun');
	return { count: items.length };
};

export type SyncAkunParams = CommonSyncParams;

export const syncAkun = async (params: SyncAkunParams) => {
	sendProcess.start(params, 'syncAkun');
	const { tahun: tahunParam, status: statusFilter, ids } = params;
	const { sync_size } = getAppConfig();
	const tahun = tahunParam ?? new Date().getFullYear();
	let lastId = 0;
	let count = 0;

	// 1. Sync Akun
	const baseCondition: (SQL<unknown> | undefined)[] = [eq(stgRiMapAkunTahun.tahun, tahun)];
	if (ids && ids.length > 0) {
		baseCondition.push(inArray(stgRiAkun.id, ids));
	}
	const statusCond = buildStatusCondition(stgRiAkun.status, statusFilter);
	if (statusCond) baseCondition.push(statusCond);

	const [countAkunRes] = await db
		.select({ total: sql<number>`count(*)` })
		.from(stgRiAkun)
		.innerJoin(
			stgRiMapAkunTahun,
			and(eq(stgRiAkun.idAkun, stgRiMapAkunTahun.idAkun), eq(stgRiMapAkunTahun.tahun, tahun))
		)
		.where(and(...baseCondition));

	const baseMapCondition: (SQL<unknown> | undefined)[] = [eq(stgRiMapAkunTahun.tahun, tahun)];
	const mapStatusCond = buildStatusCondition(stgRiMapAkunTahun.status, statusFilter);
	if (mapStatusCond) baseMapCondition.push(mapStatusCond);

	const [countMapRes] = await db
		.select({ total: sql<number>`count(*)` })
		.from(stgRiMapAkunTahun)
		.where(and(...baseMapCondition));

	const totalAkun = countAkunRes?.total ?? 0;
	const totalMap = countMapRes?.total ?? 0;
	const grandTotal = totalAkun + totalMap;

	while (true) {
		const condition: (SQL<unknown> | undefined)[] = [...baseCondition, gt(stgRiAkun.id, lastId)];

		const data = await db
			.select({ id: stgRiAkun.id, rawJson: stgRiAkun.rawJson })
			.from(stgRiAkun)
			.innerJoin(
				stgRiMapAkunTahun,
				and(eq(stgRiAkun.idAkun, stgRiMapAkunTahun.idAkun), eq(stgRiMapAkunTahun.tahun, tahun))
			)
			.where(and(...condition))
			.orderBy(stgRiAkun.id)
			.limit(sync_size);

		if (data.length === 0) {
			break;
		}

		const payload: z.input<typeof SyncAkunSchema>[] = data.map((item) => {
			const doc = JSON.parse(item.rawJson);
			const id = uuidV7FromNumberId(doc.id_akun);
			return {
				id,
				kodeAkun: doc.kode_akun || '',
				namaAkun: doc.nama_akun || '',
				level: doc.kode_akun.split('.').length,
				sipdId: Number(doc.id_akun),
				sipdDaerahId: doc.id_daerah ? Number(doc.id_daerah) : null,
				sipdJnsDanaId: doc.id_jns_dana ? Number(doc.id_jns_dana) : null,
				deskripsi: doc.ket_akun !== '0' ? doc.ket_akun || null : null,
				isBagiHasil: doc.is_bagi_hasil ?? 0,
				isBankeuKhusus: doc.is_bankeu_khusus ?? 0,
				isBankeuUmum: doc.is_bankeu_umum ?? 0,
				isBarjas: doc.is_barjas ?? 0,
				isBl: doc.is_bl ?? 0,
				isBos: doc.is_bos ?? 0,
				isBtt: doc.is_btt ?? 0,
				isBunga: doc.is_bunga ?? 0,
				isGajiAsn: doc.is_gaji_asn ?? 0,
				isHibahBrg: doc.is_hibah_brg ?? 0,
				isHibahUang: doc.is_hibah_uang ?? 0,
				isLocked: doc.is_locked ?? 0,
				isModalTanah: doc.is_modal_tanah ?? 0,
				isPembiayaan: doc.is_pembiayaan ?? 0,
				isPendapatan: doc.is_pendapatan ?? 0,
				isSosialBrg: doc.is_sosial_brg ?? 0,
				isSosialUang: doc.is_sosial_uang ?? 0,
				isSubsidi: doc.is_subsidi ?? 0,
				isTkdn: doc.is_tkdn ?? 0,
				setInput: doc.set_input ?? 0,
				setKabKota: doc.set_kab_kota ?? 0,
				setLokus: doc.set_lokus || null,
				setProv: doc.set_prov ?? 0
			};
		});

		const validData = SyncAkunSchema.array().parse(payload);

		const res = await apiFetch.sync({ route: 'syncAkun', payload: validData });
		count += res.length;
		sendProcess.progress('syncAkun', count, grandTotal);

		const maxId = data.at(-1)?.id ?? 0;
		await db
			.update(stgRiAkun)
			.set({ syncedHash: sql`hex(sha3(${sql.raw(stgRiAkun.rawJson.name)}, 256))`, status: 'synced' })
			.where(and(gt(stgRiAkun.id, lastId), lte(stgRiAkun.id, maxId)));

		lastId = maxId;
	}

	// 2. Sync Map Akun Tahun
	let lastMapId = 0;
	while (true) {
		const mapCondition: (SQL<unknown> | undefined)[] = [
			...baseMapCondition,
			gt(stgRiMapAkunTahun.id, lastMapId)
		];

		const mapData = await db
			.select({
				id: stgRiMapAkunTahun.id,
				idAkun: stgRiMapAkunTahun.idAkun,
				tahun: stgRiMapAkunTahun.tahun,
				rawJson: stgRiMapAkunTahun.rawJson
			})
			.from(stgRiMapAkunTahun)
			.where(and(...mapCondition))
			.orderBy(stgRiMapAkunTahun.id)
			.limit(sync_size);

		if (mapData.length === 0) {
			break;
		}

		const mapPayload: z.input<typeof SyncMapAkunTahunSchema>[] = mapData.map((item) => ({
			tahun: item.tahun,
			akunId: uuidV7FromNumberId(item.idAkun)
		}));

		const validMapData = SyncMapAkunTahunSchema.array().parse(mapPayload);
		const mapRes = await apiFetch.sync({ route: 'syncMapAkunTahun', payload: validMapData });
		count += mapRes.length;
		sendProcess.progress('syncAkun', count, grandTotal);

		const maxMapId = mapData.at(-1)?.id ?? 0;
		await db
			.update(stgRiMapAkunTahun)
			.set({
				syncedHash: sql`hex(sha3(${sql.raw(stgRiMapAkunTahun.rawJson.name)}, 256))`,
				status: 'synced'
			})
			.where(and(gt(stgRiMapAkunTahun.id, lastMapId), lte(stgRiMapAkunTahun.id, maxMapId)));

		lastMapId = maxMapId;
	}

	sendProcess.success(`Berhasil sync ${count} akun & mapping tahun`, 'syncAkun');
	return { rowsAffected: count };
};

export type CompareAkunParams = { tahun?: number };

export const compareAkun = async (params: CompareAkunParams) => {
	sendProcess.start(params, 'compareAkun');
	const resAkun = await db
		.update(stgRiAkun)
		.set({
			status: sql`CASE 
				WHEN ${sql.raw(stgRiAkun.syncedHash.name)} IS NULL THEN 'new'
				WHEN ${sql.raw(stgRiAkun.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiAkun.syncedHash.name)} != hex(sha3(${sql.raw(stgRiAkun.rawJson.name)}, 256)) THEN 'updated'
				WHEN ${sql.raw(stgRiAkun.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiAkun.syncedHash.name)} = hex(sha3(${sql.raw(stgRiAkun.rawJson.name)}, 256)) THEN 'synced'
				ELSE ${sql.raw(stgRiAkun.status.name)}
			END`
		})
		.run();

	const resMap = await db
		.update(stgRiMapAkunTahun)
		.set({
			status: sql`CASE 
				WHEN ${sql.raw(stgRiMapAkunTahun.syncedHash.name)} IS NULL THEN 'new'
				WHEN ${sql.raw(stgRiMapAkunTahun.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiMapAkunTahun.syncedHash.name)} != hex(sha3(${sql.raw(stgRiMapAkunTahun.rawJson.name)}, 256)) THEN 'updated'
				WHEN ${sql.raw(stgRiMapAkunTahun.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiMapAkunTahun.syncedHash.name)} = hex(sha3(${sql.raw(stgRiMapAkunTahun.rawJson.name)}, 256)) THEN 'synced'
				ELSE ${sql.raw(stgRiMapAkunTahun.status.name)}
			END`
		})
		.run();

	sendProcess.success('Berhasil compare akun dan map akun tahun', 'compareAkun');
	return { rowsAffected: (resAkun.rowsAffected || 0) + (resMap.rowsAffected || 0) };
};
