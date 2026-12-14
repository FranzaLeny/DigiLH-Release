import { db } from '@electron/db/connection';
import { stgPetaSpj } from '@electron/db/schema';
import { apiFetch } from '@electron/fetchers/api';
import { sipdPetaFetch } from '@electron/fetchers/sipd-peta';
import { uuidV7FromNumberId } from '@electron/utils/id-generator';
import { sendProcess } from '@electron/utils/logger';
import { buildStatusCondition, type CommonSyncParams } from '@electron/utils/staging-filter';
import { SyncSpjSchema } from '@electron/validator/keuangan';
import type { PembukuanSpj, SpjFungsionalSipdPeta } from '@shared/types/sipd-penatausahaan/dpa';
import { getAppConfig } from '@shared/utils/app-config';
import { and, eq, gt, inArray, lte, type SQL, sql } from 'drizzle-orm';
import type { SQLiteColumn } from 'drizzle-orm/sqlite-core';
import type * as z from 'zod';

export type ScrapeSpjPetaParams = { tahun: number; idSkpd: number; bulan?: number };
type SpjPetaInputItem = typeof stgPetaSpj.$inferInsert;

const fillMontshValue = (monthIndex: number, value1?: number, value2?: number) => {
	const months = Array.from({ length: 12 }, (_, i) =>
		monthIndex === i ? (value1 ?? value2 ?? 0) : 0
	);

	return JSON.stringify(months);
};

type RealsasiKeys =
	| 'realisasi'
	| 'realisasi_pajak'
	| 'realisasi_potongan'
	| 'pengembalian_realisasi';

type RealisasiCategory = 'gaji' | 'ls_selain_gaji' | 'up_gu_tu' | 'upgutu' | 'selain_gaji';
type RealisasiPeriod = 'bulan_sebelumnya' | 'bulan_ini' | 'sd_saat_ini';

type Realisasi<T extends string> = Record<`${T}_${RealisasiCategory}_${RealisasiPeriod}`, number>;

const fillSpj = <K extends RealsasiKeys = 'realisasi'>(params: {
	key?: K;
	item: Partial<PembukuanSpj & Realisasi<K>>;
	bku: number;
	bulan: number;
	tahun: number;
	idSkpd: number;
}): SpjPetaInputItem => {
	const { bulan, item, key = 'realisasi', bku, idSkpd, tahun } = params;

	const sortedKodeUnik = item.kode_unik
		? item.kode_unik
		: item.urut
			? String(item.urut).padStart(3, '0')
			: item.id_pajak_potongan
				? String(item.id_pajak_potongan).padStart(3, '0')
				: '';
	const idSpj = `bku.${String(bku).padStart(3, '0')}-${sortedKodeUnik || ''}`;

	const partsUnik = (item?.kode_unik as string)?.split('-');

	const upGutuBlnIni =
		(item[`${key}_up_gu_tu_bulan_ini`] as number) ?? item[`${key}_upgutu_bulan_ini`] ?? 0;
	const lsGajiBlnIni = (item[`${key}_gaji_bulan_ini`] as number) ?? 0;
	const lsLainBlnIni =
		(item[`${key}_ls_selain_gaji_bulan_ini`] as number) ?? item[`${key}_selain_gaji_bulan_ini`] ?? 0;
	const realisasi = upGutuBlnIni + lsGajiBlnIni + lsLainBlnIni;
	const kodeSubSkpd = partsUnik?.at(0);
	const nama = item.nama_akun || item.jenis || item.nama_pajak_potongan || `${bku}`;
	const data = {
		idSpj,
		tahun,

		status: 'new',
		idSkpd,
		kodeSubSkpd: (kodeSubSkpd as string)?.split('.')?.length > 5 ? kodeSubSkpd : undefined,
		kodeSubGiat: partsUnik?.at(3),
		kode: item.kode_akun || '',
		nama: nama.replace(/\\r\\n/g, ''),
		pagu: item.alokasi_anggaran || 0,

		anggaran: fillMontshValue(bulan - 1, item.alokasi_anggaran),
		realisasi: fillMontshValue(bulan - 1, realisasi),
		sisa: fillMontshValue(bulan - 1, item.sisa_pagu_anggaran),

		lsGaji: fillMontshValue(bulan - 1, lsGajiBlnIni),
		lsLain: fillMontshValue(bulan - 1, lsLainBlnIni),
		upGuTu: fillMontshValue(bulan - 1, upGutuBlnIni),

		realisasiTotal: fillMontshValue(bulan - 1, item.jumlah_sd_saat_ini),
		lsGajiTotal: fillMontshValue(bulan - 1, item[`${key}_gaji_sd_saat_ini`]),
		lsLainTotal: fillMontshValue(
			bulan - 1,
			item[`${key}_ls_selain_gaji_sd_saat_ini`],
			item[`${key}_selain_gaji_sd_saat_ini`]
		),
		upGuTuTotal: fillMontshValue(
			bulan - 1,
			item[`${key}_up_gu_tu_sd_saat_ini`],
			item[`${key}_upgutu_sd_saat_ini`]
		)
	};

	return data;
};

const updateMonth = (column: SQLiteColumn, month: number) => {
	const path = `$[${month - 1}]`;
	return sql`
	json_set(
		${column},
		${path},
		json_extract(
			excluded.${sql.raw(column.name)},
			${path}
		)
	)
`;
};

export const scrapeSpjPeta = async (
	params: ScrapeSpjPetaParams
): Promise<{ success: boolean; count: number }> => {
	const { tahun, bulan = new Date().getMonth() + 1, idSkpd } = params;
	const { batch_size } = getAppConfig();
	sendProcess.start({ params, bulan }, 'scrapeSpjPeta');

	try {
		const res: SpjFungsionalSipdPeta = await sipdPetaFetch.get({
			route: 'getSpjFungsional',
			id_skpd: idSkpd,
			tahun,
			id_pegawai: 0,
			bulan: bulan,
			type: 'SKPD',
			timeout: 60 * 1000 + 20
		});

		const items: SpjPetaInputItem[] = [];
		res.pembukuan1.forEach((item) => {
			items.push(fillSpj({ bku: 1, bulan, idSkpd, item, tahun }));
		});
		res.pembukuan2.forEach((item) => {
			items.push(fillSpj({ bku: 2, bulan, idSkpd, item, tahun }));
		});
		res.pembukuan3.forEach((item) => {
			items.push(fillSpj({ bku: 3, bulan, idSkpd, item, tahun }));
		});
		// res.pembukuan4.forEach((item) => {
		// 	items.push(fillSpj({ bku: 4, bulan, idSkpd, item,}));
		// });
		// res.pembukuan5.forEach((item) => {
		// 	items.push(fillSpj({ bku: 5, bulan, idSkpd, item, key: 'realisasi_pajak' }));
		// });
		res.pembukuan6.forEach((item) => {
			items.push(fillSpj({ bku: 6, bulan, idSkpd, item, key: 'realisasi', tahun }));
		});
		res.pembukuan7.forEach((item) => {
			items.push(fillSpj({ bku: 7, bulan, idSkpd, item, key: 'realisasi_potongan', tahun }));
		});
		res.pembukuan8.forEach((item) => {
			items.push(fillSpj({ bku: 8, bulan, idSkpd, item, key: 'realisasi_pajak', tahun }));
		});
		res.pembukuan9.forEach((item) => {
			items.push(fillSpj({ bku: 9, bulan, idSkpd, item, key: 'realisasi', tahun }));
		});
		res.pembukuan10.forEach((item) => {
			items.push(fillSpj({ bku: 10, bulan, idSkpd, item, key: 'pengembalian_realisasi', tahun }));
		});
		res.pembukuan11.forEach((item) => {
			items.push(fillSpj({ bku: 11, bulan, idSkpd, item, key: 'realisasi', tahun }));
		});
		if (!items.length) {
			throw new Error('Data SPJ Tidak Ditemukan');
		}
		let totalItems = 0;
		await db.transaction(async (tx) => {
			for (let i = 0; i < items.length; i += batch_size) {
				sendProcess.progress('scrapeSpjPeta', Math.min(i + batch_size, items.length), items.length);
				const chunk = items.slice(i, i + batch_size);

				await tx
					.insert(stgPetaSpj)
					.values(chunk)
					.onConflictDoUpdate({
						target: [stgPetaSpj.tahun, stgPetaSpj.idSkpd, stgPetaSpj.idSpj],
						set: {
							kodeSubSkpd: sql`excluded.${sql.raw(stgPetaSpj.kodeSubSkpd.name)}`,
							kodeSubGiat: sql`excluded.${sql.raw(stgPetaSpj.kodeSubGiat.name)}`,
							kode: sql`excluded.${sql.raw(stgPetaSpj.kode.name)}`,
							nama: sql`excluded.${sql.raw(stgPetaSpj.nama.name)}`,
							pagu: sql`excluded.${sql.raw(stgPetaSpj.pagu.name)}`,

							anggaran: updateMonth(stgPetaSpj.anggaran, bulan),
							sisa: updateMonth(stgPetaSpj.sisa, bulan),

							realisasi: updateMonth(stgPetaSpj.realisasi, bulan),
							lsGaji: updateMonth(stgPetaSpj.lsGaji, bulan),
							lsLain: updateMonth(stgPetaSpj.lsLain, bulan),
							upGuTu: updateMonth(stgPetaSpj.upGuTu, bulan),

							realisasiTotal: updateMonth(stgPetaSpj.realisasiTotal, bulan),
							lsGajiTotal: updateMonth(stgPetaSpj.lsGajiTotal, bulan),
							lsLainTotal: updateMonth(stgPetaSpj.lsLainTotal, bulan),
							upGuTuTotal: updateMonth(stgPetaSpj.upGuTuTotal, bulan),

							status: sql`excluded.${sql.raw(stgPetaSpj.status.name)}`,
							fetchedAt: sql`(unixepoch())`
						}
					})
					.run();
				totalItems += chunk.length;
			}
		});

		sendProcess.success(totalItems, 'scrapeSpjPeta');
		return { success: true, count: totalItems };
	} catch (err: unknown) {
		sendProcess.error(err, 'scrapeSpjPeta');
		return { success: false, count: 0 };
	}
};

const parseMonthsArray = (val: string): number[] => {
	try {
		const arr = JSON.parse(val);
		if (Array.isArray(arr)) return arr.map((v) => Number(v) || 0);
		return Array(12).fill(0);
	} catch {
		return Array(12).fill(0);
	}
};

export type SyncSpjParams = CommonSyncParams & { idSkpd?: number | undefined };

const computedHash = sql`hex(sha3(
	coalesce(${stgPetaSpj.realisasi}, '') || 
	coalesce(${stgPetaSpj.sisa}, '') || 
	coalesce(${stgPetaSpj.realisasiTotal}, '') || 
	coalesce(${stgPetaSpj.anggaran}, ''), 
	256
))`;

export const syncSpj = async (params: SyncSpjParams) => {
	sendProcess.start(params, 'syncSpj');
	const { tahun: tahunParam, status: statusFilter, ids, idSkpd: idSkpdParam } = params;
	const { sync_size } = getAppConfig();
	const tahun = tahunParam ?? new Date().getFullYear();
	let lastId = 0;
	let count = 0;

	const baseCondition: (SQL<unknown> | undefined)[] = [eq(stgPetaSpj.tahun, tahun)];
	if (idSkpdParam !== undefined && idSkpdParam !== null) {
		baseCondition.push(eq(stgPetaSpj.idSkpd, idSkpdParam));
	}
	if (ids && ids.length > 0) {
		baseCondition.push(inArray(stgPetaSpj.id, ids));
	}
	const statusCond = buildStatusCondition(stgPetaSpj.status, statusFilter);
	if (statusCond) baseCondition.push(statusCond);

	const [countRes] = await db
		.select({ total: sql<number>`count(*)` })
		.from(stgPetaSpj)
		.where(and(...baseCondition));
	const total = countRes?.total ?? 0;

	while (true) {
		const condition: (SQL<unknown> | undefined)[] = [...baseCondition, gt(stgPetaSpj.id, lastId)];

		const data = await db
			.select()
			.from(stgPetaSpj)
			.where(and(...condition))
			.orderBy(stgPetaSpj.id)
			.limit(sync_size);

		if (data.length === 0) {
			break;
		}

		const payload: z.input<typeof SyncSpjSchema>[] = data.map((item) => {
			const skpdId = uuidV7FromNumberId(item.idSkpd);
			return {
				skpdId,
				tahun,
				uraian: item.nama?.replace(/\\r\\n/g, ''),
				kode: item.kode || null,
				kodeUrut: item.idSpj,
				kodeSubSkpd: item.kodeSubSkpd || null,
				kodeSubGiat: item.kodeSubGiat || null,
				pagu: item.pagu,
				anggaran: parseMonthsArray(item.anggaran),
				sisa: parseMonthsArray(item.sisa),
				realisasi: parseMonthsArray(item.realisasi),
				lsGaji: parseMonthsArray(item.lsGaji),
				lsLain: parseMonthsArray(item.lsLain),
				upGuTu: parseMonthsArray(item.upGuTu),
				realisasiTotal: parseMonthsArray(item.realisasiTotal),
				lsGajiTotal: parseMonthsArray(item.lsGajiTotal),
				lsLainTotal: parseMonthsArray(item.lsLainTotal),
				upGuTuTotal: parseMonthsArray(item.upGuTuTotal)
			};
		});

		const validData = SyncSpjSchema.array().parse(payload);
		const res = await apiFetch.sync({ route: 'syncSpj', payload: validData });
		count += res.length;
		sendProcess.progress('syncSpj', count, total);

		const maxId = data.at(-1)?.id ?? 0;
		await db
			.update(stgPetaSpj)
			.set({ syncedHash: computedHash, status: 'synced' })
			.where(and(gt(stgPetaSpj.id, lastId), lte(stgPetaSpj.id, maxId)));

		lastId = maxId;
	}

	sendProcess.success(`Berhasil sync ${count} data SPJ`, 'syncSpj');
	return { rowsAffected: count };
};

export type CompareSpjParams = { tahun?: number | undefined; idSkpd?: number | undefined };

export const compareSpj = async (params: CompareSpjParams = {}) => {
	sendProcess.start(params, 'compareSpj');
	const { tahun = new Date().getFullYear(), idSkpd } = params;
	const conditions = [eq(stgPetaSpj.tahun, tahun)];
	if (idSkpd !== undefined && idSkpd !== null) {
		conditions.push(eq(stgPetaSpj.idSkpd, idSkpd));
	}
	const res = await db
		.update(stgPetaSpj)
		.set({
			status: sql`CASE 
            WHEN ${stgPetaSpj.syncedHash} IS NULL THEN 'new'
            WHEN ${stgPetaSpj.syncedHash} = ${computedHash} THEN 'synced'
            ELSE 'updated'
        END`
		})
		.where(and(...conditions))
		.run();

	sendProcess.success('Berhasil compare SPJ', 'compareSpj');
	return { rowsAffected: res.rowsAffected };
};
