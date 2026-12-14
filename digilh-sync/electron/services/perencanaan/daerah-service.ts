import { db } from '@electron/db/connection';
import { stgRiDaerah } from '@electron/db/schema';
import { apiFetch } from '@electron/fetchers/api';
import { uuidV7FromNumberId } from '@electron/utils/id-generator';
import { sendProcess } from '@electron/utils/logger';
import { buildStatusCondition, type CommonSyncParams } from '@electron/utils/staging-filter';
import { SyncDaerahSchema } from '@electron/validator/perencanaan/daerah';
import type { LokasiByProvinsiSipd } from '@shared/types/sipd-perencanaan/master/alamat/desa-kelurahan';
import { getAppConfig } from '@shared/utils/app-config';
import { and, gt, inArray, lte, type SQL, sql } from 'drizzle-orm';
import type z from 'zod';

import { sipdRiFetch } from '../../fetchers/sipd-ri';

export interface ScrapeDaerahParams {
	tahun: number;
}

type RawData = {
	idDaerah: string;
	idProp?: string;
	idKabKota?: string;
	idKecamatan?: string;
	idLurah?: string;
	kode: string;
	nama: string;
	tipe: string;
	level: number;
	id_prop?: number;
	id_kab_kota?: number;
	id_camat?: number;
	id_lurah?: number;
	isDesa: number;
};

const extractProvKabKec = (data: LokasiByProvinsiSipd[]): RawData[] => {
	const allData = new Map<string, RawData>();

	for (const item of data) {
		try {
			const idProp = uuidV7FromNumberId(item.id_prop);
			const idKabKota = uuidV7FromNumberId(`${item.id_prop}${item.id_kab_kota}`);
			const idKecamatan = uuidV7FromNumberId(`${item.id_prop}${item.id_kab_kota}${item.id_camat}`);
			const idKelurahan = uuidV7FromNumberId(
				`${item.id_prop}${item.id_kab_kota}${item.id_camat}${item.id_lurah}`
			);

			const hasProp = allData.has(idProp);
			const hasKabKota = allData.has(idKabKota);
			const hasKecamatan = allData.has(idKecamatan);
			const hasKelurahan = allData.has(idKelurahan);
			if (!hasProp) {
				allData.set(idProp, {
					idDaerah: idProp,
					kode: item.kode_prop,
					nama: item.nama_prop,
					tipe: 'propinsi',
					id_prop: item.id_prop,
					isDesa: 0,
					level: 2
				});
			}
			if (!hasKabKota) {
				allData.set(idKabKota, {
					idDaerah: idKabKota,
					idProp: idProp,
					kode: item.kode_kab_kota,
					nama: item.nama_kab_kota,
					tipe: 'kab_kota',
					id_prop: item.id_prop,
					id_kab_kota: item.id_kab_kota,
					isDesa: 0,
					level: 3
				});
			}
			if (!hasKecamatan) {
				allData.set(idKecamatan, {
					idDaerah: idKecamatan,
					idProp: idProp,
					idKabKota: idKabKota,
					kode: item.kode_camat,
					nama: item.nama_camat,
					tipe: 'kecamatan',
					id_prop: item.id_prop,
					id_kab_kota: item.id_kab_kota,
					id_camat: item.id_camat,
					isDesa: 0,
					level: 4
				});
			}
			if (!hasKelurahan) {
				allData.set(idKelurahan, {
					idDaerah: idKelurahan,
					idProp: idProp,
					idKabKota: idKabKota,
					idKecamatan: idKecamatan,
					idLurah: idKelurahan,
					kode: item.kode_lurah,
					nama: item.nama_lurah,
					tipe: 'desa_kelurahan',
					id_prop: item.id_prop,
					id_kab_kota: item.id_kab_kota,
					id_camat: item.id_camat,
					id_lurah: item.id_lurah,
					isDesa: item?.ket === 'Desa' ? 1 : 0,
					level: 5
				});
			}
		} catch {
			sendProcess.error(
				`Failed to extractProvKabKec for item ${item.id_prop || item.id_kab_kota || 'unknown'}`
			);
		}
	}

	return [...allData.values()];
};

type DaerahInput = Omit<typeof stgRiDaerah.$inferInsert, 'id' | 'fetchedAt'>;

export const scrapeDaerah = async (params: ScrapeDaerahParams): Promise<{ count: number }> => {
	const { tahun } = params;
	const { batch_size: batchSize } = getAppConfig();

	sendProcess.start(params, 'scrapeDaerah');

	const res = await sipdRiFetch.post({ route: 'listProvinsi', tahun });

	if (!res.data?.length) {
		throw new Error('Data Provinsi tidak ditemukan');
	}

	let totalInserted = 0;

	for (let i = 0; i < res.data.length; i++) {
		const provinsi = res.data[i];
		sendProcess.progress('scrapeDaerah', i + 1, res.data.length);
		const data = await sipdRiFetch.post({
			route: 'listLokasiByProvinsi',
			tahun,
			id_daerah: provinsi.id_daerah
		});
		if (!data.data?.length) continue;
		const mappedData = extractProvKabKec(data.data);
		totalInserted += mappedData.length;

		await db.transaction(async (tx) => {
			for (let j = 0; j < mappedData.length; j += batchSize) {
				const chunk: DaerahInput[] = mappedData
					.slice(j, j + batchSize)
					?.map((d) => ({
						idDaerah: d.idDaerah,
						jenis: d.tipe,
						nama: d.nama,
						status: 'new',
						rawJson: JSON.stringify(d)
					}));
				await tx
					.insert(stgRiDaerah)
					.values(chunk)
					.onConflictDoUpdate({
						target: [stgRiDaerah.idDaerah],
						set: {
							nama: sql`excluded.${sql.raw(stgRiDaerah.nama.name)}`,
							jenis: sql`excluded.${sql.raw(stgRiDaerah.jenis.name)}`,
							status: 'updated',
							rawJson: sql`excluded.${sql.raw(stgRiDaerah.rawJson.name)}`,
							fetchedAt: sql`excluded.${sql.raw(stgRiDaerah.fetchedAt.name)}`
						}
					})
					.run();
			}
		});
	}

	sendProcess.success(totalInserted, 'scrapeDaerah');
	return { count: totalInserted };
};

export type SyncDaerahParams = CommonSyncParams;
const getLevel = (tipe: string): number => {
	switch (tipe) {
		case 'propinsi':
			return 2;
		case 'kab_kota':
			return 3;
		case 'kecamatan':
			return 4;
		case 'desa_kelurahan':
			return 5;
		default:
			return 2;
	}
};
export const syncDaerah = async (params: SyncDaerahParams) => {
	sendProcess.start(params, 'syncDaerah');
	const { status: statusFilter, ids } = params;
	const { sync_size } = getAppConfig();
	let lastId = 0;
	let count = 0;

	const baseCondition: (SQL<unknown> | undefined)[] = [];
	if (ids && ids.length > 0) {
		baseCondition.push(inArray(stgRiDaerah.id, ids));
	}
	const statusCond = buildStatusCondition(stgRiDaerah.status, statusFilter);
	if (statusCond) baseCondition.push(statusCond);

	const [countRes] = await db
		.select({ total: sql<number>`count(*)` })
		.from(stgRiDaerah)
		.where(baseCondition.length > 0 ? and(...baseCondition) : undefined);
	const total = countRes?.total ?? 0;

	while (true) {
		const condition: (SQL<unknown> | undefined)[] = [...baseCondition, gt(stgRiDaerah.id, lastId)];

		const data = await db
			.select()
			.from(stgRiDaerah)
			.where(and(...condition))
			.orderBy(stgRiDaerah.id)
			.limit(sync_size);

		if (data.length === 0) {
			break;
		}

		const payload: z.input<typeof SyncDaerahSchema>[] = data.map((item) => {
			const doc: RawData = JSON.parse(item.rawJson);

			return {
				id: item.idDaerah,
				namaDaerah: item.nama || doc.nama || '',
				level: doc.level ? Number(doc.level) : getLevel(item.jenis || doc.tipe),
				propId: doc.idProp || null,
				kabKotaId: doc.idKabKota || null,
				camatId: doc.idKecamatan || null,
				lurahId: doc.idLurah || null,
				sipdIdProp: doc.id_prop ? Number(doc.id_prop) : null,
				sipdIdKabKota: doc.id_kab_kota ? Number(doc.id_kab_kota) : null,
				sipdIdCamat: doc.id_camat ? Number(doc.id_camat) : null,
				sipdIdLurah: doc.id_lurah ? Number(doc.id_lurah) : null,
				isDesa: doc.isDesa ? Number(doc.isDesa) : 0
			};
		});

		const validData = SyncDaerahSchema.array().parse(payload);

		const res = await apiFetch.sync({ route: 'syncDaerah', payload: validData });

		const maxId = data.at(-1)?.id ?? 0;
		await db
			.update(stgRiDaerah)
			.set({ syncedHash: sql`hex(sha3(${sql.raw(stgRiDaerah.rawJson.name)}, 256))`, status: 'synced' })
			.where(and(gt(stgRiDaerah.id, lastId), lte(stgRiDaerah.id, maxId)));

		lastId = maxId;
		count += res.length;
		sendProcess.progress('syncDaerah', count, total);
	}

	sendProcess.success(`Berhasil sync ${count} Master Daerah`, 'syncDaerah');
	return { rowsAffected: count };
};

export type CompareDaerahParams = { tahun?: number };

export const compareDaerah = async (params: CompareDaerahParams) => {
	sendProcess.start(params, 'compareDaerah');
	const res = await db
		.update(stgRiDaerah)
		.set({
			status: sql`CASE 
				WHEN ${sql.raw(stgRiDaerah.syncedHash.name)} IS NULL THEN 'new'
				WHEN ${sql.raw(stgRiDaerah.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiDaerah.syncedHash.name)} != hex(sha3(${sql.raw(stgRiDaerah.rawJson.name)}, 256)) THEN 'updated'
				WHEN ${sql.raw(stgRiDaerah.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiDaerah.syncedHash.name)} = hex(sha3(${sql.raw(stgRiDaerah.rawJson.name)}, 256)) THEN 'synced'
				ELSE ${sql.raw(stgRiDaerah.status.name)}
			END`
		})
		.run();

	sendProcess.success('Berhasil compare Master Daerah', 'compareDaerah');
	return { rowsAffected: res.rowsAffected };
};
