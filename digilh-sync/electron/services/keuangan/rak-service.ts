import { db } from '@electron/db/connection';
import { stgPetaBlSubGiat, stgPetaRak, stgRiJadwal, stgRiUrusan } from '@electron/db/schema';
import { apiFetch } from '@electron/fetchers/api';
import { sipdPetaFetch } from '@electron/fetchers/sipd-peta';
import {
	generateIdDaerahKabKota,
	generateRkaSubGiatAktifId,
	generateRkaSubGiatId,
	uuidV7FromNumberId
} from '@electron/utils/id-generator';
import { sendProcess } from '@electron/utils/logger';
import { buildStatusCondition, type CommonSyncParams } from '@electron/utils/staging-filter';
import { SyncRakSchema } from '@electron/validator/keuangan';
import type { RakBlSubGiatSipdPeta } from '@shared/types/sipd-penatausahaan/dpa';
import { getAppConfig } from '@shared/utils/app-config';
import { getErrorMessage } from '@shared/utils/error';
import { replaceKodeBidur } from '@shared/utils/perencanan';
import { and, eq, gt, inArray, lte, type SQL, sql } from 'drizzle-orm';
import type * as z from 'zod';

import { getJadwalPetaAktif } from './jadwal-service';

export type ScrapeRakPetaParams = {
	tahun: number;
	idSkpd: number;
	idJadwal?: number;
	idJadwalPeta?: number;
};

export const scrapeRakPeta = async (
	params: ScrapeRakPetaParams
): Promise<{ success: boolean; count: number }> => {
	sendProcess.start(params, 'scrapeRakPeta');
	const { tahun, idSkpd } = params;
	const { batch_size: batchSize } = getAppConfig();

	let idJadwalPeta: number;
	let idJadwal: number;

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
			idJadwal = found.idJadwal;
			idJadwalPeta = found.idJadwalPeta;
		} else {
			const active = await getJadwalPetaAktif({ tahun });
			idJadwal = active.id_jadwal_sipd;
			idJadwalPeta = active.id_jadwal;
		}
	} else {
		const active = await getJadwalPetaAktif({ tahun });
		idJadwal = active.id_jadwal_sipd;
		idJadwalPeta = active.id_jadwal;
	}

	try {
		const subGiats = await db
			.select({
				idRakSubGiat: stgPetaBlSubGiat.idRakSubGiat,
				idUnit: stgPetaBlSubGiat.idUnit,
				idSkpd: stgPetaBlSubGiat.idSkpd,
				idBidur: stgPetaBlSubGiat.idBidur,
				idProgram: stgPetaBlSubGiat.idProgram,
				idGiat: stgPetaBlSubGiat.idGiat,
				idSubGiat: stgPetaBlSubGiat.idSubGiat,
				idSubSkpd: stgPetaBlSubGiat.idSubSkpd,
				idUrusan: stgPetaBlSubGiat.idUrusan,
				nama: stgPetaBlSubGiat.nama
			})
			.from(stgPetaBlSubGiat)
			.where(and(eq(stgPetaBlSubGiat.idJadwalPeta, idJadwalPeta), eq(stgPetaBlSubGiat.idSkpd, idSkpd)))
			.all();
		if (subGiats.length === 0) {
			throw new Error('Data Belanja Sub Kegiatan Tidak Ditemukan');
		}
		let totalItems = 0;

		for (let i = 0; i < subGiats.length; i++) {
			const subGiat = subGiats[i];
			sendProcess.progress('scrapeRakPeta', i + 1, subGiats.length);
			try {
				const res = await sipdPetaFetch.get({
					route: 'getRakBlSubGiat',
					tahun,
					id_unit: subGiat.idSkpd,
					id_skpd: subGiat.idSkpd,
					id_bidang_urusan: subGiat.idBidur,
					id_program: subGiat.idProgram,
					id_giat: subGiat.idGiat,
					id_sub_giat: subGiat.idSubGiat,
					id_sub_skpd: subGiat.idSubSkpd,
					id_urusan: subGiat.idUrusan
				});

				const items: RakBlSubGiatSipdPeta[] = Array.isArray(res) ? res : [];

				const insertValues = items.map((item) => {
					const rak: number[] = [];
					Object.entries(item).forEach(([key, value]) => {
						if (Number.isInteger(Number(key)) && typeof value === 'number') {
							rak.push(value);
						}
					});
					return {
						tahun,
						idRakAkun: item.id_rak_belanja,
						idJadwal: idJadwal,
						idJadwalPeta: idJadwalPeta,
						idSkpd: item.id_sub_skpd,
						idAkun: item.id_akun,
						idRakSubgiat: subGiat.idRakSubGiat,
						kode: item.kode_akun,
						nama: item.nama_akun?.replace(/\\r\\n/g, ''),
						nilai: item.nilai,
						nilaiRak: item.nilai_rak,
						rak: JSON.stringify(rak),
						status: 'new',
						rawJson: JSON.stringify(item)
					};
				});

				await db.transaction(async (tx) => {
					for (let i = 0; i < insertValues.length; i += batchSize) {
						const chunk = insertValues.slice(i, i + batchSize);
						await tx
							.insert(stgPetaRak)
							.values(chunk)
							.onConflictDoUpdate({
								target: [stgPetaRak.idJadwal, stgPetaRak.idRakAkun],
								set: {
									tahun: sql`excluded.${sql.raw(stgPetaRak.tahun.name)}`,
									idJadwalPeta: sql`excluded.${sql.raw(stgPetaRak.idJadwalPeta.name)}`,
									idSkpd: sql`excluded.${sql.raw(stgPetaRak.idSkpd.name)}`,
									nama: sql`excluded.${sql.raw(stgPetaRak.nama.name)}`,
									nilai: sql`excluded.${sql.raw(stgPetaRak.nilai.name)}`,
									rak: sql`excluded.${sql.raw(stgPetaRak.rak.name)}`,
									status: sql`excluded.${sql.raw(stgPetaRak.status.name)}`,
									rawJson: sql`excluded.${sql.raw(stgPetaRak.rawJson.name)}`,
									fetchedAt: sql`excluded.${sql.raw(stgPetaRak.fetchedAt.name)}`
								}
							})
							.run();
					}
				});

				totalItems += items.length;
			} catch (err: unknown) {
				sendProcess.error(`Gagal fetch RAK ${subGiat.nama}: ${getErrorMessage(err)}`, 'scrapeRakPeta');
			}
		}

		sendProcess.success(totalItems, 'scrapeRakPeta');
		return { success: true, count: totalItems };
	} catch (err: unknown) {
		sendProcess.error(err, 'scrapeRakPeta');
		return { success: false, count: 0 };
	}
};

export type SyncRakParams = CommonSyncParams & {
	idJadwal?: number | undefined;
	idJadwalPeta?: number | undefined;
};

export const syncRak = async (params: SyncRakParams) => {
	sendProcess.start(params, 'syncRak');
	const {
		tahun: tahunParam,
		status: statusFilter,
		ids,
		idJadwal: idJadwalParam,
		idJadwalPeta: idJadwalPetaParam
	} = params;
	const { sync_size, id_daerah: idDaerahConfig } = getAppConfig();
	const tahun = tahunParam ?? new Date().getFullYear();
	let lastId = 0;
	let count = 0;

	const baseCondition: (SQL<unknown> | undefined)[] = [eq(stgPetaRak.tahun, tahun)];
	if (idJadwalParam !== undefined && idJadwalParam !== null) {
		baseCondition.push(eq(stgPetaRak.idJadwal, idJadwalParam));
	}
	if (idJadwalPetaParam !== undefined && idJadwalPetaParam !== null) {
		baseCondition.push(eq(stgPetaRak.idJadwalPeta, idJadwalPetaParam));
	}
	if (ids && ids.length > 0) {
		baseCondition.push(inArray(stgPetaRak.id, ids));
	}
	const statusCond = buildStatusCondition(stgPetaRak.status, statusFilter);
	if (statusCond) baseCondition.push(statusCond);

	const [countRes] = await db
		.select({ total: sql<number>`count(*)` })
		.from(stgPetaRak)
		.where(and(...baseCondition));
	const urusanList = await db
		.selectDistinct({ kodeUrusan: stgRiUrusan.kode, namaUrusan: stgRiUrusan.nama })
		.from(stgRiUrusan);
	const total = countRes?.total ?? 0;
	if (!urusanList.length) {
		throw new Error('Data urusan tidak ditemukan');
	}

	while (true) {
		const condition: (SQL<unknown> | undefined)[] = [...baseCondition, gt(stgPetaRak.id, lastId)];

		const data = await db
			.select()
			.from(stgPetaRak)
			.where(and(...condition))
			.orderBy(stgPetaRak.id)
			.limit(sync_size);

		if (data.length === 0) {
			break;
		}

		const payload: z.input<typeof SyncRakSchema>[] = data.map((item) => {
			const doc = JSON.parse(item.rawJson);

			let daerahId = uuidV7FromNumberId(doc.id_daerah || idDaerahConfig);
			if ((doc.id_daerah || idDaerahConfig) === 424) {
				daerahId = generateIdDaerahKabKota(doc.id_daerah);
			}
			const skpdId = uuidV7FromNumberId(doc.id_skpd || item.idSkpd);
			const subSkpdId = uuidV7FromNumberId(doc.id_sub_skpd || doc.id_skpd || item.idSkpd);
			const jadwalId = uuidV7FromNumberId(item.idJadwal);
			const akunId = uuidV7FromNumberId(item.idAkun);
			const subGiatId = uuidV7FromNumberId(doc.id_sub_giat || 1);
			const [kdUrusan] = doc?.kode_bidang_urusan.split('.');
			const urusan = urusanList.find((x) => x.kodeUrusan === kdUrusan);
			const rkaSubGiatId = generateRkaSubGiatId(
				{ id_sub_skpd: doc.id_sub_skpd || item.idSkpd },
				{ id_jadwal: item.idJadwal, id_sub_giat: doc.id_sub_giat }
			);
			const rkaSubGiatAktifId = generateRkaSubGiatAktifId(
				{ id_sub_skpd: doc.id_sub_skpd || item.idSkpd },
				{ id_sub_giat: doc.id_sub_giat, tahun }
			);

			let parsedRak: number[] = [];
			try {
				parsedRak = JSON.parse(item.rak);
			} catch {
				parsedRak = [];
			}
			const kodeBidur = doc.kode_bidang_urusan;

			return {
				tahun,
				daerahId,
				sipdId: Number(item.idRakAkun),
				sipdAkunId: Number(item.idAkun),
				kodeAkun: item.kode,
				kodeBidangUrusan: doc.kode_bidang_urusan || '',
				kodeUrusan: doc.kode_urusan || urusan?.kodeUrusan,
				kodeGiat: replaceKodeBidur(doc.kode_giat, kodeBidur),
				kodeProgram: replaceKodeBidur(doc.kode_program, kodeBidur),
				kodeSubGiat: replaceKodeBidur(doc.kode_sub_giat, kodeBidur),
				kodeSkpd: doc.kode_skpd || '',
				kodeSubSkpd: doc.kode_sub_skpd || '',
				namaAkun: item.nama?.replace(/\\r\\n/g, ''),
				namaUrusan: doc.nama_urusan?.replace(/\\r\\n/g, '') || urusan?.namaUrusan,
				namaBidangUrusan: doc.nama_bidang_urusan?.replace(/\\r\\n/g, ''),
				namaGiat: doc.nama_giat?.replace(/\\r\\n/g, ''),
				namaProgram: doc.nama_program?.replace(/\\r\\n/g, ''),
				namaSkpd: doc.nama_skpd.replace(/\\r\\n/g, ''),
				namaSubGiat: doc.nama_sub_giat?.replace(/\\r\\n/g, ''),
				namaSubSkpd: doc.nama_sub_skpd?.replace(/\\r\\n/g, ''),
				nilai: item.nilai,
				nilaiRak: item.nilaiRak,
				rak: parsedRak,
				skpdId,
				subSkpdId,
				subGiatId,
				rkaSubGiatId,
				rkaSubGiatAktifId,
				jadwalId,
				akunId
			};
		});

		const validData = SyncRakSchema.array().parse(payload);
		const res = await apiFetch.sync({ route: 'syncRak', payload: validData });
		count += res.length;
		sendProcess.progress('syncRak', count, total);

		const maxId = data.at(-1)?.id ?? 0;
		await db
			.update(stgPetaRak)
			.set({ syncedHash: sql`hex(sha3(${sql.raw(stgPetaRak.rawJson.name)}, 256))`, status: 'synced' })
			.where(and(gt(stgPetaRak.id, lastId), lte(stgPetaRak.id, maxId)));

		lastId = maxId;
	}

	sendProcess.success(`Berhasil sync ${count} data RAK`, 'syncRak');
	return { rowsAffected: count };
};

export type CompareRakParams = {
	tahun?: number | undefined;
	idJadwal?: number | undefined;
	idJadwalPeta?: number | undefined;
};

export const compareRak = async (params: CompareRakParams = {}) => {
	sendProcess.start(params, 'compareRak');
	const { tahun = new Date().getFullYear(), idJadwal, idJadwalPeta } = params;
	const conditions = [eq(stgPetaRak.tahun, tahun)];
	if (idJadwal !== undefined && idJadwal !== null) {
		conditions.push(eq(stgPetaRak.idJadwal, idJadwal));
	}
	if (idJadwalPeta !== undefined && idJadwalPeta !== null) {
		conditions.push(eq(stgPetaRak.idJadwalPeta, idJadwalPeta));
	}
	const res = await db
		.update(stgPetaRak)
		.set({
			status: sql`CASE 
				WHEN ${sql.raw(stgPetaRak.syncedHash.name)} IS NULL THEN 'new'
				WHEN ${sql.raw(stgPetaRak.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgPetaRak.syncedHash.name)} != hex(sha3(${sql.raw(stgPetaRak.rawJson.name)}, 256)) THEN 'updated'
				WHEN ${sql.raw(stgPetaRak.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgPetaRak.syncedHash.name)} = hex(sha3(${sql.raw(stgPetaRak.rawJson.name)}, 256)) THEN 'synced'
				ELSE ${sql.raw(stgPetaRak.status.name)}
			END`
		})
		.where(and(...conditions))
		.run();

	sendProcess.success('Berhasil compare RAK', 'compareRak');
	return { rowsAffected: res.rowsAffected };
};
