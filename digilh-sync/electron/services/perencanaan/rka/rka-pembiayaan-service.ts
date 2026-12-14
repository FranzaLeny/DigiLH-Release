import { apiFetch } from '@electron/fetchers/api';
import {
	generateIdDaerahKabKota,
	generateRkaSkpdId,
	uuidV7FromNumberId
} from '@electron/utils/id-generator';
import { buildStatusCondition, type CommonSyncParams } from '@electron/utils/staging-filter';
import { SyncRkaPembiayaanSchema } from '@electron/validator/perencanaan/rka-pembiayaan';
import { getAppConfig } from '@shared/utils/app-config';
import { and, eq, gt, inArray, lte, type SQL, sql } from 'drizzle-orm';
import type z from 'zod';

import { db } from '../../../db/connection';
import { stgRiRkaPembiayaan, stgRiRkaSkpd } from '../../../db/schema/staging-ri';
import { sipdRiFetch } from '../../../fetchers/sipd-ri';
import { sendProcess } from '../../../utils/logger';
import { getJadwalAktifSipd } from './rka-jadwal-service';

export interface ScrapeRkaPembiayaanParams {
	tahun: number;
	idUnit?: number;
	tipe_pembiayaan?: 'penerimaan' | 'pengeluaran';
}
type InsertRkaPembiayaan = typeof stgRiRkaPembiayaan.$inferInsert;
export const scrapeRkaPembiayaan = async (
	params: ScrapeRkaPembiayaanParams
): Promise<{ count: number }> => {
	const { tahun, idUnit: paramIdUnit, tipe_pembiayaan } = params;
	const { id_daerah: idDaerah, batch_size: batchSize, conc_sipd_ri } = getAppConfig();
	sendProcess.start(params, 'scrapeRkaPembiayaan');

	const activeJadwal = await getJadwalAktifSipd(tahun);
	if (!activeJadwal?.idJadwal) {
		throw new Error('Tidak ada jadwal anggaran yang aktif di SIPD-RI');
	}
	const idJadwal = activeJadwal.idJadwal;
	const idJadwalMurni = activeJadwal.id_jadwal_murni || null;

	let skpds = [];
	if (paramIdUnit) {
		skpds.push({ idUnit: paramIdUnit });
	} else {
		skpds = await db
			.select({ idUnit: stgRiRkaSkpd.idSkpd, nama: stgRiRkaSkpd.nama })
			.from(stgRiRkaSkpd)
			.where(and(eq(stgRiRkaSkpd.tahun, tahun), eq(stgRiRkaSkpd.idJadwal, idJadwal)))
			.all();
	}
	if (!skpds.length) {
		throw new Error('Tidak ada data SKPD');
	}

	const typesToScrape: ('penerimaan' | 'pengeluaran')[] = tipe_pembiayaan
		? [tipe_pembiayaan]
		: ['penerimaan', 'pengeluaran'];

	const itemsToInsert: InsertRkaPembiayaan[] = [];

	for (const tipe of typesToScrape) {
		for (let i = 0; i < skpds.length; i++) {
			const { idUnit } = skpds[i];

			sendProcess.progress('scrapeRkaPembiayaan', i + 1, skpds.length * typesToScrape.length);

			const listRes = await sipdRiFetch
				.post({
					route: 'listPembiayaanByUnit',
					tahun,
					id_daerah: idDaerah,
					id_unit: idUnit,
					tipe_pembiayaan: tipe
				})
				.catch(() => ({ data: [] }));

			const listData = listRes.data || [];
			if (listData.length > 0) {
				for (let j = 0; j < listData.length; j += conc_sipd_ri) {
					const batch = listData.slice(j, j + conc_sipd_ri);
					const batchResults = await Promise.all(
						batch.map(async (listItem) => {
							const viewRes = await sipdRiFetch
								.post({
									route: 'pembiayaanView',
									tahun,
									id_daerah: idDaerah,
									id_pembiayaan: listItem.id_pembiayaan
								})
								.catch(() => ({ data: [] }));

							const viewData = viewRes.data || [];

							const murni = Number(listItem.murni || 0);
							return viewData.map((v) => ({
								...v,
								murni,
								tipe_pembiayaan: tipe,
								id_jadwal: idJadwal,
								id_jadwal_murni: idJadwalMurni
							}));
						})
					);

					const flatBatchResults = batchResults.flat();

					for (const doc of flatBatchResults) {
						itemsToInsert.push({
							idJadwal,
							idSkpd: doc.id_unit,
							idSubSkpd: doc.id_unit,
							tahun,
							idPembiayaan: Number(doc.id_pembiayaan || doc.id_akun),
							tipePembiayaan: tipe,
							status: 'new',
							nama: String(doc.uraian || doc.nama_akun || ''),
							totalPembiayaan: Number(doc.total || 0),
							rawJson: JSON.stringify(doc)
						});
					}
				}
			}
		}
	}

	if (itemsToInsert.length === 0) {
		throw new Error('Tidak ada data Pembiayaan yang didapat.');
	}

	await db.transaction(async (tx) => {
		for (let i = 0; i < itemsToInsert.length; i += batchSize) {
			const chunk = itemsToInsert.slice(i, i + batchSize);
			await tx
				.insert(stgRiRkaPembiayaan)
				.values(chunk)
				.onConflictDoUpdate({
					target: [stgRiRkaPembiayaan.idJadwal, stgRiRkaPembiayaan.idPembiayaan],
					set: {
						idSkpd: sql`excluded.${sql.raw(stgRiRkaPembiayaan.idSkpd.name)}`,
						idSubSkpd: sql`excluded.${sql.raw(stgRiRkaPembiayaan.idSubSkpd.name)}`,
						tahun: sql`excluded.${sql.raw(stgRiRkaPembiayaan.tahun.name)}`,
						tipePembiayaan: sql`excluded.${sql.raw(stgRiRkaPembiayaan.tipePembiayaan.name)}`,
						status: 'updated',
						nama: sql`excluded.${sql.raw(stgRiRkaPembiayaan.nama.name)}`,
						totalPembiayaan: sql`excluded.${sql.raw(stgRiRkaPembiayaan.totalPembiayaan.name)}`,
						rawJson: sql`excluded.${sql.raw(stgRiRkaPembiayaan.rawJson.name)}`,
						fetchedAt: sql`excluded.${sql.raw(stgRiRkaPembiayaan.fetchedAt.name)}`
					}
				})
				.run();
		}
	});

	sendProcess.success(itemsToInsert.length, 'scrapeRkaPembiayaan');
	return { count: itemsToInsert.length };
};

export type SyncRkaPembiayaanParams = CommonSyncParams & { idJadwal?: number; idSkpd?: number };

export const syncRkaPembiayaan = async (params: SyncRkaPembiayaanParams) => {
	sendProcess.start(params, 'syncRkaPembiayaan');
	const { tahun: tahunParam, idJadwal, idSkpd, status: statusFilter, ids } = params;
	const { sync_size } = getAppConfig();
	const tahun = tahunParam ?? new Date().getFullYear();
	let lastId = 0;
	let count = 0;

	const baseCondition: (SQL<unknown> | undefined)[] = [eq(stgRiRkaPembiayaan.tahun, tahun)];
	if (idJadwal) baseCondition.push(eq(stgRiRkaPembiayaan.idJadwal, idJadwal));
	if (idSkpd) baseCondition.push(eq(stgRiRkaPembiayaan.idSkpd, idSkpd));
	if (ids && ids.length > 0) {
		baseCondition.push(inArray(stgRiRkaPembiayaan.id, ids));
	}
	const statusCond = buildStatusCondition(stgRiRkaPembiayaan.status, statusFilter);
	if (statusCond) baseCondition.push(statusCond);

	const [countRes] = await db
		.select({ total: sql<number>`count(*)` })
		.from(stgRiRkaPembiayaan)
		.where(and(...baseCondition));
	const total = countRes?.total ?? 0;

	const activeJadwal = await getJadwalAktifSipd(tahun);
	const jadwalMurniId = activeJadwal?.id_jadwal_murni
		? uuidV7FromNumberId(activeJadwal.id_jadwal_murni)
		: null;

	while (true) {
		const condition: (SQL<unknown> | undefined)[] = [
			...baseCondition,
			gt(stgRiRkaPembiayaan.id, lastId)
		];

		const data = await db
			.select()
			.from(stgRiRkaPembiayaan)
			.where(and(...condition))
			.orderBy(stgRiRkaPembiayaan.id)
			.limit(sync_size);

		if (data.length === 0) {
			break;
		}

		const payload: z.input<typeof SyncRkaPembiayaanSchema>[] = data.map((item) => {
			const doc = JSON.parse(item.rawJson);
			const id = uuidV7FromNumberId(doc.id_pembiayaan || item.idPembiayaan);
			const rkaSkpdId = generateRkaSkpdId(
				{ id_skpd: item.idSkpd, id_sub_skpd: item.idSubSkpd },
				{ id_jadwal: item.idJadwal }
			);

			return {
				id,
				tahun: Number(item.tahun),
				daerahId: generateIdDaerahKabKota(doc.id_daerah),
				unitId: uuidV7FromNumberId(item.idSkpd),
				skpdId: uuidV7FromNumberId(item.idSubSkpd || item.idSkpd),
				rkaSkpdId,
				akunId: uuidV7FromNumberId(doc.id_akun || doc.id_pembiayaan || item.idPembiayaan),
				uraian: doc.uraian || doc.nama_akun || item.nama || '',
				keterangan: doc.keterangan || null,
				volume: Number(doc.volume || 1),
				satuan: doc.satuan || '-',
				koefisien: doc.koefisien || '1',
				nilai: Number(doc.total || doc.nilai || item.totalPembiayaan || 0),
				total: Number(doc.total || item.totalPembiayaan || 0),
				murni: Number(doc.murni || 0),
				tipePembiayaan: doc.tipe_pembiayaan || item.tipePembiayaan,
				jadwalId: uuidV7FromNumberId(item.idJadwal),
				jadwalMurniId: jadwalMurniId || undefined,
				sipdId: doc.id_pembiayaan || item.idPembiayaan,
				sipdIdUnik: doc.id_unik || undefined,
				sipdDaerahId: doc.id_daerah || undefined,
				sipdUnitId: doc.id_unit || undefined,
				sipdAkunId: doc.id_akun || undefined,
				sipdJadwalId: doc.id_jadwal || undefined
			};
		});

		const validData = SyncRkaPembiayaanSchema.array().parse(payload);

		await apiFetch.sync({ route: 'syncRkaPembiayaan', payload: validData });

		const maxId = data.at(-1)?.id ?? 0;
		await db
			.update(stgRiRkaPembiayaan)
			.set({
				syncedHash: sql`hex(sha3(${sql.raw(stgRiRkaPembiayaan.rawJson.name)}, 256))`,
				status: 'synced'
			})
			.where(and(gt(stgRiRkaPembiayaan.id, lastId), lte(stgRiRkaPembiayaan.id, maxId)));

		lastId = maxId;
		count += data.length;
		sendProcess.progress('syncRkaPembiayaan', count, total);
	}

	sendProcess.success('Berhasil sync RKA Pembiayaan', 'syncRkaPembiayaan');
	return { rowsAffected: count };
};

export type CompareRkaPembiayaanParams = { tahun?: number; idJadwal?: number; idSkpd?: number };

export const compareRkaPembiayaan = async (params: CompareRkaPembiayaanParams) => {
	sendProcess.start(params, 'compareRkaPembiayaan');
	const res = await db
		.update(stgRiRkaPembiayaan)
		.set({
			status: sql`CASE 
				WHEN ${sql.raw(stgRiRkaPembiayaan.syncedHash.name)} IS NULL THEN 'new'
				WHEN ${sql.raw(stgRiRkaPembiayaan.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiRkaPembiayaan.syncedHash.name)} != hex(sha3(${sql.raw(stgRiRkaPembiayaan.rawJson.name)}, 256)) THEN 'updated'
				WHEN ${sql.raw(stgRiRkaPembiayaan.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiRkaPembiayaan.syncedHash.name)} = hex(sha3(${sql.raw(stgRiRkaPembiayaan.rawJson.name)}, 256)) THEN 'synced'
				ELSE ${sql.raw(stgRiRkaPembiayaan.status.name)}
			END`
		})
		.run();

	sendProcess.success('Berhasil compare RKA Pembiayaan', 'compareRkaPembiayaan');
	return { rowsAffected: res.rowsAffected };
};
