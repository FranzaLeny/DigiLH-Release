import { apiFetch } from '@electron/fetchers/api';
import { generateRkaGiatId, uuidV7FromNumberId } from '@electron/utils/id-generator';
import { buildStatusCondition, type CommonSyncParams } from '@electron/utils/staging-filter';
import {
	SyncRkaGiatCapaianSchema,
	SyncRkaGiatHasilSchema,
	SyncRkaGiatOutputSchema,
	SyncRkaGiatSchema
} from '@electron/validator/perencanaan/rka-giat';
import { getAppConfig } from '@shared/utils/app-config';
import { and, eq, gt, inArray, lte, type SQL, sql } from 'drizzle-orm';
import type z from 'zod';

import { db } from '../../../db/connection';
import {
	stgRiRkaGiat,
	stgRiRkaGiatCapaian,
	stgRiRkaGiatHasil,
	stgRiRkaGiatOutput
} from '../../../db/schema/staging-ri';
import { sipdRiFetch } from '../../../fetchers/sipd-ri';
import { sendProcess } from '../../../utils/logger';
import { getJadwalAktifSipd } from './rka-jadwal-service';

export interface ScrapeRkaGiatParams {
	tahun: number;
	idSkpd?: number;
	idJadwal?: number;
}

// 1. Scrap RKA Kegiatan
export const scrapeRkaGiat = async (params: ScrapeRkaGiatParams): Promise<{ count: number }> => {
	const { tahun, idSkpd, idJadwal: idJadwalParam } = params;
	const { id_daerah: idDaerah, batch_size: batchSize } = getAppConfig();

	sendProcess.start(params, 'scrapeRkaGiat');

	const activeJadwal = await getJadwalAktifSipd(tahun);
	if (!activeJadwal?.idJadwal) {
		throw new Error('Tidak ada jadwal anggaran yang aktif di SIPD-RI');
	}
	const idJadwal = idJadwalParam || activeJadwal.idJadwal;

	const res = await sipdRiFetch.post({
		route: 'listBlGiatByDaerahTahun',
		id_daerah: idDaerah,
		tahun,
		is_anggaran: 1
	});

	const items = res?.data || [];
	if (!Array.isArray(items) || items.length === 0) {
		throw new Error('Tidak ada data RKA Kegiatan yang didapat.');
	}

	// Filter by unit/SKPD if specified
	const filteredItems = idSkpd
		? items.filter((item: Record<string, unknown>) => Number(item.id_skpd || item.skpd_id) === idSkpd)
		: items;

	const insertValues = filteredItems.map((item) => {
		return {
			tahun,
			idGiat: item.id_giat || 0,
			idJadwal,
			idBl: item.id_bl || 0,
			idBidur: item.id_bidang_urusan || 0,
			idSkpd: item.id_skpd || 0,
			idSubSkpd: item.id_sub_skpd || 0,
			idProgram: item.id_program || 0,
			status: 'new',
			kode: `${item.id_skpd}.${item.id_sub_skpd}.${item.id_program}.${item.id_giat}`,
			nama: item.sasaran,
			rawJson: JSON.stringify(item)
		};
	});

	await db.transaction(async (tx) => {
		for (let i = 0; i < insertValues.length; i += batchSize) {
			sendProcess.progress(
				'scrapeRkaGiat',
				Math.min(i + batchSize, insertValues.length),
				insertValues.length
			);
			const chunk = insertValues.slice(i, i + batchSize);
			await tx
				.insert(stgRiRkaGiat)
				.values(chunk)
				.onConflictDoUpdate({
					target: [
						stgRiRkaGiat.idBidur,
						stgRiRkaGiat.idSkpd,
						stgRiRkaGiat.idSubSkpd,
						stgRiRkaGiat.idJadwal,
						stgRiRkaGiat.idGiat,
						stgRiRkaGiat.idBl
					],
					set: {
						status: 'updated',
						kode: sql`excluded.${sql.raw(stgRiRkaGiat.kode.name)}`,
						nama: sql`excluded.${sql.raw(stgRiRkaGiat.nama.name)}`,
						rawJson: sql`excluded.${sql.raw(stgRiRkaGiat.rawJson.name)}`,
						fetchedAt: sql`excluded.${sql.raw(stgRiRkaGiat.fetchedAt.name)}`
					}
				})
				.run();
		}
	});

	sendProcess.success(filteredItems.length, 'scrapeRkaGiat');
	return { count: filteredItems.length };
};

// 2. Scrap Capaian RKA Kegiatan
export const scrapeRkaGiatCapaian = async (
	params: ScrapeRkaGiatParams
): Promise<{ count: number }> => {
	const { tahun, idSkpd, idJadwal: idJadwalParam } = params;
	const { id_daerah: idDaerah, batch_size: batchSize, conc_sipd_ri } = getAppConfig();

	sendProcess.start(params, 'scrapeRkaGiatCapaian');

	const activeJadwal = await getJadwalAktifSipd(tahun);
	if (!activeJadwal?.idJadwal) {
		throw new Error('Tidak ada jadwal anggaran yang aktif di SIPD-RI');
	}
	const idJadwal = idJadwalParam || activeJadwal.idJadwal;
	const condition = [eq(stgRiRkaGiat.idJadwal, idJadwal)];
	if (idSkpd) {
		condition.push(eq(stgRiRkaGiat.idSkpd, idSkpd));
	}
	const dataGiat = await db
		.select({
			idGiat: stgRiRkaGiat.idGiat,
			idSkpd: stgRiRkaGiat.idSkpd,
			idSubSkpd: stgRiRkaGiat.idSubSkpd,
			idProgram: stgRiRkaGiat.idProgram,
			nama: stgRiRkaGiat.nama
		})
		.from(stgRiRkaGiat)
		.where(and(...condition))
		.all();

	if (dataGiat?.length === 0) {
		throw new Error('Silahkan sinkronisasi data RKA Kegiatan terlebih dahulu.');
	}
	const insertValues: Omit<typeof stgRiRkaGiatCapaian.$inferInsert, 'id' | 'fetchedAt'>[] = [];
	for (let i = 0; i < dataGiat.length; i += conc_sipd_ri) {
		sendProcess.progress(
			'scrapeRkaGiatCapaian',
			Math.min(i + conc_sipd_ri, dataGiat.length),
			dataGiat.length
		);
		const batchData = dataGiat.slice(i, i + conc_sipd_ri);
		await Promise.all(
			batchData.map(async (item) => {
				await sipdRiFetch
					.post({
						route: 'listCapaianBlGiatByGiat',
						id_daerah: idDaerah,
						tahun,
						id_giat: item.idGiat,
						id_skpd: item.idSkpd,
						id_sub_skpd: item.idSubSkpd,
						id_program: item.idProgram,
						id_unit: item.idSkpd
					})
					.then((cap) => {
						if (cap.data.length > 0) {
							cap.data.forEach((c) => {
								insertValues.push({
									idJadwal,
									tahun,
									idSkpd: c.id_skpd,
									idSubSkpd: c.id_sub_skpd,
									idGiat: c.id_giat,
									tolakUkur: c.tolak_ukur,
									targetTeks: c.target_teks || '',
									idCapaianBl: c.id_capaian_bl,
									status: 'new',
									idProgram: item.idProgram,
									rawJson: JSON.stringify(c)
								});
							});
						}
					})
					.catch(async (err) => {
						sendProcess.error(item.nama, 'scrapeRkaGiatCapaian');
						sendProcess.error(err, 'scrapeRkaGiatCapaian');
					});
			})
		);
	}

	await db.transaction(async (tx) => {
		for (let i = 0; i < insertValues.length; i += batchSize) {
			sendProcess.progress(
				'scrapeRkaGiatCapaian',
				Math.min(i + batchSize, insertValues.length),
				insertValues.length
			);
			const chunk = insertValues.slice(i, i + batchSize);
			await tx
				.insert(stgRiRkaGiatCapaian)
				.values(chunk)
				.onConflictDoUpdate({
					target: [
						stgRiRkaGiatCapaian.idSkpd,
						stgRiRkaGiatCapaian.idSubSkpd,
						stgRiRkaGiatCapaian.idJadwal,
						stgRiRkaGiatCapaian.idGiat,
						stgRiRkaGiatCapaian.idCapaianBl
					],
					set: {
						status: 'updated',
						targetTeks: sql`excluded.${sql.raw(stgRiRkaGiatCapaian.targetTeks.name)}`,
						tolakUkur: sql`excluded.${sql.raw(stgRiRkaGiatCapaian.tolakUkur.name)}`,
						rawJson: sql`excluded.${sql.raw(stgRiRkaGiatCapaian.rawJson.name)}`,
						fetchedAt: sql`excluded.${sql.raw(stgRiRkaGiatCapaian.fetchedAt.name)}`
					}
				})
				.run();
		}
	});

	sendProcess.success(insertValues.length, 'scrapeRkaGiatCapaian');
	return { count: insertValues.length };
};

// 3. Scrap Output RKA Kegiatan
export const scrapeRkaGiatOutput = async (
	params: ScrapeRkaGiatParams
): Promise<{ count: number }> => {
	const { tahun, idSkpd, idJadwal: idJadwalParam } = params;
	const { id_daerah: idDaerah, batch_size: batchSize } = getAppConfig();

	sendProcess.start(params, 'scrapeRkaGiatOutput');

	const activeJadwal = await getJadwalAktifSipd(tahun);
	if (!activeJadwal?.idJadwal) {
		throw new Error('Tidak ada jadwal anggaran yang aktif di SIPD-RI');
	}
	const idJadwal = idJadwalParam || activeJadwal.idJadwal;

	const res = await sipdRiFetch.post({
		route: 'listOutputBlGiatByTahunDaerah',
		id_daerah: idDaerah,
		tahun,
		is_anggaran: 1
	});

	const items = res?.data || [];
	if (!Array.isArray(items) || items.length === 0) {
		throw new Error('Tidak ada data Output Kegiatan yang didapat.');
	}

	const filteredItems = idSkpd
		? items.filter((item: Record<string, unknown>) => Number(item.id_skpd || item.id_unit) === idSkpd)
		: items;

	const insertValues: Omit<typeof stgRiRkaGiatOutput.$inferInsert, 'id' | 'fetchedAt'>[] =
		filteredItems.map((item) => {
			return {
				idOutputGiat: item.id_output_giat,
				idJadwal,
				tahun,
				idDaerah: item.id_daerah,
				idSkpd: item.id_skpd,
				idSubSkpd: item.id_sub_skpd,
				idProgram: item.id_program,
				idGiat: item.id_giat,
				tolakUkur: item.tolok_ukur || '',
				targetTeks: item.target_teks || '',
				status: 'new',
				rawJson: JSON.stringify(item)
			};
		});

	await db.transaction(async (tx) => {
		for (let i = 0; i < insertValues.length; i += batchSize) {
			sendProcess.progress(
				'scrapeRkaGiatOutput',
				Math.min(i + batchSize, insertValues.length),
				insertValues.length
			);
			const chunk = insertValues.slice(i, i + batchSize);
			await tx
				.insert(stgRiRkaGiatOutput)
				.values(chunk)
				.onConflictDoUpdate({
					target: [
						stgRiRkaGiatOutput.idSkpd,
						stgRiRkaGiatOutput.idSubSkpd,
						stgRiRkaGiatOutput.idJadwal,
						stgRiRkaGiatOutput.idGiat,
						stgRiRkaGiatOutput.idOutputGiat
					],
					set: {
						status: 'updated',
						tolakUkur: sql`excluded.${sql.raw(stgRiRkaGiatOutput.tolakUkur.name)}`,
						targetTeks: sql`excluded.${sql.raw(stgRiRkaGiatOutput.targetTeks.name)}`,
						rawJson: sql`excluded.${sql.raw(stgRiRkaGiatOutput.rawJson.name)}`,
						fetchedAt: sql`excluded.${sql.raw(stgRiRkaGiatOutput.fetchedAt.name)}`
					}
				})
				.run();
		}
	});

	sendProcess.success(filteredItems.length, 'scrapeRkaGiatOutput');
	return { count: filteredItems.length };
};

// 3.1. Scrap Hasil RKA Kegiatan (satu per satu per kegiatan via listHasilBlGiatByGiat)
export const scrapeRkaGiatHasil = async (
	params: ScrapeRkaGiatParams
): Promise<{ count: number }> => {
	const { tahun, idSkpd, idJadwal: idJadwalParam } = params;
	const { id_daerah: idDaerah, batch_size: batchSize, conc_sipd_ri } = getAppConfig();

	sendProcess.start(params, 'scrapeRkaGiatHasil');

	const activeJadwal = await getJadwalAktifSipd(tahun);
	if (!activeJadwal?.idJadwal) {
		throw new Error('Tidak ada jadwal anggaran yang aktif di SIPD-RI');
	}
	const idJadwal = idJadwalParam || activeJadwal.idJadwal;
	const condition = [eq(stgRiRkaGiat.idJadwal, idJadwal)];
	if (idSkpd) {
		condition.push(eq(stgRiRkaGiat.idSkpd, idSkpd));
	}
	const dataGiat = await db
		.select({
			idGiat: stgRiRkaGiat.idGiat,
			idSkpd: stgRiRkaGiat.idSkpd,
			idSubSkpd: stgRiRkaGiat.idSubSkpd,
			idProgram: stgRiRkaGiat.idProgram,
			nama: stgRiRkaGiat.nama
		})
		.from(stgRiRkaGiat)
		.where(and(...condition))
		.all();

	if (dataGiat.length === 0) {
		throw new Error('Silahkan sinkronisasi data RKA Kegiatan terlebih dahulu.');
	}

	const insertValues: Omit<typeof stgRiRkaGiatHasil.$inferInsert, 'id' | 'fetchedAt'>[] = [];
	for (let i = 0; i < dataGiat.length; i += conc_sipd_ri) {
		sendProcess.progress(
			'scrapeRkaGiatHasil',
			Math.min(i + conc_sipd_ri, dataGiat.length),
			dataGiat.length
		);
		const batchData = dataGiat.slice(i, i + conc_sipd_ri);
		await Promise.all(
			batchData.map(async (item) => {
				await sipdRiFetch
					.post({
						route: 'listHasilBlGiatByGiat',
						id_daerah: idDaerah,
						tahun,
						id_giat: item.idGiat,
						id_skpd: item.idSkpd,
						id_sub_skpd: item.idSubSkpd,
						id_program: item.idProgram,
						id_unit: item.idSkpd
					})
					.then((hasil) => {
						if (Array.isArray(hasil?.data) && hasil.data.length > 0) {
							hasil.data.forEach((h) => {
								insertValues.push({
									idHasilBl: h.id_hasil_bl,
									idJadwal,
									tahun,
									idDaerah,
									idSkpd: h.id_skpd || item.idSkpd,
									idSubSkpd: h.id_sub_skpd || item.idSubSkpd,
									idProgram: item.idProgram,
									idGiat: h.id_giat || item.idGiat,
									tolakUkur: h.tolak_ukur || '',
									targetTeks: h.target_teks || '',
									satuan: h.satuan || null,
									target: h.target !== undefined && h.target !== null ? Number(h.target) : null,
									status: 'new',
									rawJson: JSON.stringify(h)
								});
							});
						}
					})
					.catch((err) => {
						sendProcess.error(item.nama, 'scrapeRkaGiatHasil');
						sendProcess.error(err, 'scrapeRkaGiatHasil');
					});
			})
		);
	}

	await db.transaction(async (tx) => {
		for (let i = 0; i < insertValues.length; i += batchSize) {
			sendProcess.progress(
				'scrapeRkaGiatHasil',
				Math.min(i + batchSize, insertValues.length),
				insertValues.length
			);
			const chunk = insertValues.slice(i, i + batchSize);
			await tx
				.insert(stgRiRkaGiatHasil)
				.values(chunk)
				.onConflictDoUpdate({
					target: [
						stgRiRkaGiatHasil.idSkpd,
						stgRiRkaGiatHasil.idSubSkpd,
						stgRiRkaGiatHasil.idJadwal,
						stgRiRkaGiatHasil.idGiat,
						stgRiRkaGiatHasil.idHasilBl
					],
					set: {
						status: 'updated',
						tolakUkur: sql`excluded.${sql.raw(stgRiRkaGiatHasil.tolakUkur.name)}`,
						targetTeks: sql`excluded.${sql.raw(stgRiRkaGiatHasil.targetTeks.name)}`,
						satuan: sql`excluded.${sql.raw(stgRiRkaGiatHasil.satuan.name)}`,
						target: sql`excluded.${sql.raw(stgRiRkaGiatHasil.target.name)}`,
						rawJson: sql`excluded.${sql.raw(stgRiRkaGiatHasil.rawJson.name)}`,
						fetchedAt: sql`excluded.${sql.raw(stgRiRkaGiatHasil.fetchedAt.name)}`
					}
				})
				.run();
		}
	});

	sendProcess.success(insertValues.length, 'scrapeRkaGiatHasil');
	return { count: insertValues.length };
};

// 7. Sync RKA Kegiatan
export type SyncRkaGiatParams = CommonSyncParams & { idJadwal?: number; idSkpd?: number };

export const syncRkaGiat = async (params: SyncRkaGiatParams) => {
	sendProcess.start(params, 'syncRkaGiat');
	const { tahun: tahunParam, idJadwal, idSkpd, status: statusFilter, ids } = params;
	const { sync_size } = getAppConfig();
	const tahun = tahunParam ?? new Date().getFullYear();
	let lastId = 0;
	let count = 0;

	const baseCondition: (SQL<unknown> | undefined)[] = [eq(stgRiRkaGiat.tahun, tahun)];
	if (idJadwal) baseCondition.push(eq(stgRiRkaGiat.idJadwal, idJadwal));
	if (idSkpd) baseCondition.push(eq(stgRiRkaGiat.idSkpd, idSkpd));
	if (ids && ids.length > 0) {
		baseCondition.push(inArray(stgRiRkaGiat.id, ids));
	}
	const statusCond = buildStatusCondition(stgRiRkaGiat.status, statusFilter);
	if (statusCond) baseCondition.push(statusCond);

	const [countRes] = await db
		.select({ total: sql<number>`count(*)` })
		.from(stgRiRkaGiat)
		.where(and(...baseCondition));
	const total = countRes?.total ?? 0;

	while (true) {
		const condition: (SQL<unknown> | undefined)[] = [...baseCondition, gt(stgRiRkaGiat.id, lastId)];

		const data = await db
			.select()
			.from(stgRiRkaGiat)
			.where(and(...condition))
			.orderBy(stgRiRkaGiat.id)
			.limit(sync_size);

		if (data.length === 0) {
			break;
		}

		const payload: z.input<typeof SyncRkaGiatSchema>[] = data.map((item) => {
			const doc = JSON.parse(item.rawJson);
			const id = generateRkaGiatId(
				{ id_skpd: item.idSkpd, id_sub_skpd: item.idSubSkpd },
				{ id_jadwal: item.idJadwal, id_giat: item.idGiat }
			);

			return {
				id,
				sipdBlId: doc.id_bl ? Number(doc.id_bl) : null,
				giatId: uuidV7FromNumberId(item.idGiat),
				kodeBl: item.kode || null,
				sasaran: doc.sasaran || item.nama || '-',
				jadwalId: uuidV7FromNumberId(item.idJadwal)
			};
		});

		const validData = SyncRkaGiatSchema.array().parse(payload);

		await apiFetch.sync({ route: 'syncRkaGiat', payload: validData });

		const maxId = data.at(-1)?.id ?? 0;
		await db
			.update(stgRiRkaGiat)
			.set({
				syncedHash: sql`hex(sha3(${sql.raw(stgRiRkaGiat.rawJson.name)}, 256))`,
				status: 'synced'
			})
			.where(and(gt(stgRiRkaGiat.id, lastId), lte(stgRiRkaGiat.id, maxId)));

		lastId = maxId;
		count += data.length;
		sendProcess.progress('syncRkaGiat', count, total);
	}

	sendProcess.success('Berhasil sync RKA Kegiatan', 'syncRkaGiat');
	return { rowsAffected: count };
};

// 8. Sync Capaian RKA Kegiatan
export const syncRkaGiatCapaian = async (params: SyncRkaGiatParams) => {
	sendProcess.start(params, 'syncRkaGiatCapaian');
	const { tahun: tahunParam, idJadwal, idSkpd, status: statusFilter, ids } = params;
	const { sync_size } = getAppConfig();
	const tahun = tahunParam ?? new Date().getFullYear();
	let lastId = 0;
	let count = 0;

	const baseCondition: (SQL<unknown> | undefined)[] = [eq(stgRiRkaGiatCapaian.tahun, tahun)];
	if (idJadwal) baseCondition.push(eq(stgRiRkaGiatCapaian.idJadwal, idJadwal));
	if (idSkpd) baseCondition.push(eq(stgRiRkaGiatCapaian.idSkpd, idSkpd));
	if (ids && ids.length > 0) {
		baseCondition.push(inArray(stgRiRkaGiatCapaian.id, ids));
	}
	const statusCond = buildStatusCondition(stgRiRkaGiatCapaian.status, statusFilter);
	if (statusCond) baseCondition.push(statusCond);

	const [countRes] = await db
		.select({ total: sql<number>`count(*)` })
		.from(stgRiRkaGiatCapaian)
		.where(and(...baseCondition));
	const total = countRes?.total ?? 0;

	while (true) {
		const condition: (SQL<unknown> | undefined)[] = [
			...baseCondition,
			gt(stgRiRkaGiatCapaian.id, lastId)
		];

		const data = await db
			.select()
			.from(stgRiRkaGiatCapaian)
			.where(and(...condition))
			.orderBy(stgRiRkaGiatCapaian.id)
			.limit(sync_size);

		if (data.length === 0) {
			break;
		}

		const payload: z.input<typeof SyncRkaGiatCapaianSchema>[] = data.map((item) => {
			const doc = JSON.parse(item.rawJson);
			const rkaGiatId = generateRkaGiatId(
				{ id_skpd: item.idSkpd, id_sub_skpd: item.idSubSkpd },
				{ id_jadwal: item.idJadwal, id_giat: item.idGiat }
			);
			const id = generateRkaGiatId(
				{ id_skpd: item.idSkpd, id_sub_skpd: item.idSubSkpd },
				{ id_jadwal: item.idJadwal, id_giat: item.idGiat, suffix: item.idCapaianBl }
			);

			return {
				id,
				rkaGiatId,
				tolakUkur: doc.tolak_ukur || item.tolakUkur || null,
				target: doc.target || null,
				satuan: doc.satuan || null,
				targetTeks: doc.target_teks || item.targetTeks || null,
				kodeRpjm: doc.kode_rpjm || null,
				sipdId: Number(doc.id_capaian_bl || item.idCapaianBl)
			};
		});

		const validData = SyncRkaGiatCapaianSchema.array().parse(payload);

		await apiFetch.sync({ route: 'syncRkaGiatCapaian', payload: validData });

		const maxId = data.at(-1)?.id ?? 0;
		await db
			.update(stgRiRkaGiatCapaian)
			.set({
				syncedHash: sql`hex(sha3(${sql.raw(stgRiRkaGiatCapaian.rawJson.name)}, 256))`,
				status: 'synced'
			})
			.where(and(gt(stgRiRkaGiatCapaian.id, lastId), lte(stgRiRkaGiatCapaian.id, maxId)));

		lastId = maxId;
		count += data.length;
		sendProcess.progress('syncRkaGiatCapaian', count, total);
	}

	sendProcess.success('Berhasil sync RKA Kegiatan Capaian', 'syncRkaGiatCapaian');
	return { rowsAffected: count };
};

// 9. Sync Output RKA Kegiatan
export const syncRkaGiatOutput = async (params: SyncRkaGiatParams) => {
	sendProcess.start(params, 'syncRkaGiatOutput');
	const { tahun: tahunParam, idJadwal, idSkpd, status: statusFilter, ids } = params;
	const { sync_size } = getAppConfig();
	const tahun = tahunParam ?? new Date().getFullYear();
	let lastId = 0;
	let count = 0;

	const baseCondition: (SQL<unknown> | undefined)[] = [eq(stgRiRkaGiatOutput.tahun, tahun)];
	if (idJadwal) baseCondition.push(eq(stgRiRkaGiatOutput.idJadwal, idJadwal));
	if (idSkpd) baseCondition.push(eq(stgRiRkaGiatOutput.idSkpd, idSkpd));
	if (ids && ids.length > 0) {
		baseCondition.push(inArray(stgRiRkaGiatOutput.id, ids));
	}
	const statusCond = buildStatusCondition(stgRiRkaGiatOutput.status, statusFilter);
	if (statusCond) baseCondition.push(statusCond);

	const [countRes] = await db
		.select({ total: sql<number>`count(*)` })
		.from(stgRiRkaGiatOutput)
		.where(and(...baseCondition));
	const total = countRes?.total ?? 0;

	while (true) {
		const condition: (SQL<unknown> | undefined)[] = [
			...baseCondition,
			gt(stgRiRkaGiatOutput.id, lastId)
		];

		const data = await db
			.select()
			.from(stgRiRkaGiatOutput)
			.where(and(...condition))
			.orderBy(stgRiRkaGiatOutput.id)
			.limit(sync_size);

		if (data.length === 0) {
			break;
		}

		const payload: z.input<typeof SyncRkaGiatOutputSchema>[] = data.map((item) => {
			const doc = JSON.parse(item.rawJson);
			const rkaGiatId = generateRkaGiatId(
				{ id_skpd: item.idSkpd, id_sub_skpd: item.idSubSkpd },
				{ id_jadwal: item.idJadwal, id_giat: item.idGiat }
			);
			const id = generateRkaGiatId(
				{ id_skpd: item.idSkpd, id_sub_skpd: item.idSubSkpd },
				{ id_jadwal: item.idJadwal, id_giat: item.idGiat, suffix: item.idOutputGiat }
			);
			return {
				id,
				rkaGiatId,
				tolakUkur: doc.tolok_ukur || doc.tolak_ukur || item.tolakUkur || null,
				target: doc.target || null,
				satuan: doc.satuan || null,
				targetTeks: doc.target_teks?.trim() || item.targetTeks?.trim() || null,
				kodeRpjm: doc.kode_rpjm || null,
				kodeRenstra: doc.kode_renstra || null,
				sipdId: Number(doc.id_output_giat || item.idOutputGiat)
			};
		});

		const validData = SyncRkaGiatOutputSchema.array().parse(payload);

		await apiFetch.sync({ route: 'syncRkaGiatOutput', payload: validData });

		const maxId = data.at(-1)?.id ?? 0;
		await db
			.update(stgRiRkaGiatOutput)
			.set({
				syncedHash: sql`hex(sha3(${sql.raw(stgRiRkaGiatOutput.rawJson.name)}, 256))`,
				status: 'synced'
			})
			.where(and(gt(stgRiRkaGiatOutput.id, lastId), lte(stgRiRkaGiatOutput.id, maxId)));

		lastId = maxId;
		count += data.length;
		sendProcess.progress('syncRkaGiatOutput', count, total);
	}

	sendProcess.success('Berhasil sync RKA Kegiatan Output', 'syncRkaGiatOutput');
	return { rowsAffected: count };
};

export type CompareRkaGiatParams = { tahun?: number; idJadwal?: number; idSkpd?: number };

export const compareRkaGiat = async (params: CompareRkaGiatParams = {}) => {
	sendProcess.start(params, 'compareRkaGiat');
	const res = await db
		.update(stgRiRkaGiat)
		.set({
			status: sql`CASE 
				WHEN ${sql.raw(stgRiRkaGiat.syncedHash.name)} IS NULL THEN 'new'
				WHEN ${sql.raw(stgRiRkaGiat.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiRkaGiat.syncedHash.name)} != hex(sha3(${sql.raw(stgRiRkaGiat.rawJson.name)}, 256)) THEN 'updated'
				WHEN ${sql.raw(stgRiRkaGiat.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiRkaGiat.syncedHash.name)} = hex(sha3(${sql.raw(stgRiRkaGiat.rawJson.name)}, 256)) THEN 'synced'
				ELSE ${sql.raw(stgRiRkaGiat.status.name)}
			END`
		})
		.run();

	sendProcess.success('Berhasil compare RKA Kegiatan', 'compareRkaGiat');
	return { rowsAffected: res.rowsAffected };
};

export type CompareRkaGiatCapaianParams = { tahun?: number; idJadwal?: number; idSkpd?: number };

export const compareRkaGiatCapaian = async (params: CompareRkaGiatCapaianParams = {}) => {
	sendProcess.start(params, 'compareRkaGiatCapaian');
	const res = await db
		.update(stgRiRkaGiatCapaian)
		.set({
			status: sql`CASE 
				WHEN ${sql.raw(stgRiRkaGiatCapaian.syncedHash.name)} IS NULL THEN 'new'
				WHEN ${sql.raw(stgRiRkaGiatCapaian.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiRkaGiatCapaian.syncedHash.name)} != hex(sha3(${sql.raw(stgRiRkaGiatCapaian.rawJson.name)}, 256)) THEN 'updated'
				WHEN ${sql.raw(stgRiRkaGiatCapaian.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiRkaGiatCapaian.syncedHash.name)} = hex(sha3(${sql.raw(stgRiRkaGiatCapaian.rawJson.name)}, 256)) THEN 'synced'
				ELSE ${sql.raw(stgRiRkaGiatCapaian.status.name)}
			END`
		})
		.run();

	sendProcess.success('Berhasil compare RKA Kegiatan Capaian', 'compareRkaGiatCapaian');
	return { rowsAffected: res.rowsAffected };
};

export type CompareRkaGiatOutputParams = { tahun?: number; idJadwal?: number; idSkpd?: number };

export const compareRkaGiatOutput = async (params: CompareRkaGiatOutputParams = {}) => {
	sendProcess.start(params, 'compareRkaGiatOutput');
	const res = await db
		.update(stgRiRkaGiatOutput)
		.set({
			status: sql`CASE 
				WHEN ${sql.raw(stgRiRkaGiatOutput.syncedHash.name)} IS NULL THEN 'new'
				WHEN ${sql.raw(stgRiRkaGiatOutput.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiRkaGiatOutput.syncedHash.name)} != hex(sha3(${sql.raw(stgRiRkaGiatOutput.rawJson.name)}, 256)) THEN 'updated'
				WHEN ${sql.raw(stgRiRkaGiatOutput.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiRkaGiatOutput.syncedHash.name)} = hex(sha3(${sql.raw(stgRiRkaGiatOutput.rawJson.name)}, 256)) THEN 'synced'
				ELSE ${sql.raw(stgRiRkaGiatOutput.status.name)}
			END`
		})
		.run();

	sendProcess.success('Berhasil compare RKA Kegiatan Output', 'compareRkaGiatOutput');
	return { rowsAffected: res.rowsAffected };
};

// 9.1. Sync Hasil RKA Kegiatan
export const syncRkaGiatHasil = async (params: SyncRkaGiatParams) => {
	sendProcess.start(params, 'syncRkaGiatHasil');
	const { tahun: tahunParam, idJadwal, idSkpd, status: statusFilter, ids } = params;
	const { sync_size } = getAppConfig();
	const tahun = tahunParam ?? new Date().getFullYear();
	let lastId = 0;
	let count = 0;

	const baseCondition: (SQL<unknown> | undefined)[] = [eq(stgRiRkaGiatHasil.tahun, tahun)];
	if (idJadwal) baseCondition.push(eq(stgRiRkaGiatHasil.idJadwal, idJadwal));
	if (idSkpd) baseCondition.push(eq(stgRiRkaGiatHasil.idSkpd, idSkpd));
	if (ids && ids.length > 0) {
		baseCondition.push(inArray(stgRiRkaGiatHasil.id, ids));
	}
	const statusCond = buildStatusCondition(stgRiRkaGiatHasil.status, statusFilter);
	if (statusCond) baseCondition.push(statusCond);

	const [countRes] = await db
		.select({ total: sql<number>`count(*)` })
		.from(stgRiRkaGiatHasil)
		.where(and(...baseCondition));
	const total = countRes?.total ?? 0;

	while (true) {
		const condition: (SQL<unknown> | undefined)[] = [
			...baseCondition,
			gt(stgRiRkaGiatHasil.id, lastId)
		];

		const data = await db
			.select()
			.from(stgRiRkaGiatHasil)
			.where(and(...condition))
			.orderBy(stgRiRkaGiatHasil.id)
			.limit(sync_size);

		if (data.length === 0) {
			break;
		}

		const payload: z.input<typeof SyncRkaGiatHasilSchema>[] = data.map((item) => {
			const doc = JSON.parse(item.rawJson);
			const rkaGiatId = generateRkaGiatId(
				{ id_skpd: item.idSkpd, id_sub_skpd: item.idSubSkpd },
				{ id_jadwal: item.idJadwal, id_giat: item.idGiat }
			);
			const id = generateRkaGiatId(
				{ id_skpd: item.idSkpd, id_sub_skpd: item.idSubSkpd },
				{ id_jadwal: item.idJadwal, id_giat: item.idGiat, suffix: item.idHasilBl }
			);
			return {
				id,
				rkaGiatId,
				tolakUkur: doc.tolak_ukur || item.tolakUkur || null,
				target:
					doc.target !== undefined && doc.target !== null
						? String(doc.target)
						: item.target !== null
							? String(item.target)
							: null,
				satuan: doc.satuan || item.satuan || null,
				targetTeks: doc.target_teks?.trim() || item.targetTeks?.trim() || null,
				sipdId: Number(doc.id_hasil_bl || item.idHasilBl)
			};
		});

		const validData = SyncRkaGiatHasilSchema.array().parse(payload);

		await apiFetch.sync({ route: 'syncRkaGiatHasil', payload: validData });

		const maxId = data.at(-1)?.id ?? 0;
		await db
			.update(stgRiRkaGiatHasil)
			.set({
				syncedHash: sql`hex(sha3(${sql.raw(stgRiRkaGiatHasil.rawJson.name)}, 256))`,
				status: 'synced'
			})
			.where(and(gt(stgRiRkaGiatHasil.id, lastId), lte(stgRiRkaGiatHasil.id, maxId)));

		lastId = maxId;
		count += data.length;
		sendProcess.progress('syncRkaGiatHasil', count, total);
	}

	sendProcess.success('Berhasil sync RKA Kegiatan Hasil', 'syncRkaGiatHasil');
	return { rowsAffected: count };
};

export type CompareRkaGiatHasilParams = { tahun?: number; idJadwal?: number; idSkpd?: number };

export const compareRkaGiatHasil = async (params: CompareRkaGiatHasilParams = {}) => {
	sendProcess.start(params, 'compareRkaGiatHasil');
	const res = await db
		.update(stgRiRkaGiatHasil)
		.set({
			status: sql`CASE 
				WHEN ${sql.raw(stgRiRkaGiatHasil.syncedHash.name)} IS NULL THEN 'new'
				WHEN ${sql.raw(stgRiRkaGiatHasil.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiRkaGiatHasil.syncedHash.name)} != hex(sha3(${sql.raw(stgRiRkaGiatHasil.rawJson.name)}, 256)) THEN 'updated'
				WHEN ${sql.raw(stgRiRkaGiatHasil.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiRkaGiatHasil.syncedHash.name)} = hex(sha3(${sql.raw(stgRiRkaGiatHasil.rawJson.name)}, 256)) THEN 'synced'
				ELSE ${sql.raw(stgRiRkaGiatHasil.status.name)}
			END`
		})
		.run();

	sendProcess.success('Berhasil compare RKA Kegiatan Hasil', 'compareRkaGiatHasil');
	return { rowsAffected: res.rowsAffected };
};
