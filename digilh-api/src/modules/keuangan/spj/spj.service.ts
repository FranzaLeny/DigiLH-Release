import type { SessionUser } from '@core/middlewares/auth';
import { AppError } from '@core/utils/error';
import db from '@/core/lib/db';
import { findSkpdKepalaBySkpd } from '@/modules/perencanaan/rka-skpd/rka-skpd.repository';

import { findManySpj } from './spj.repository';

// const uniq = <T>(arr: T[]): T[] => Array.from(new Set(arr));
// const keyBy = <T>(arr: T[], key: keyof T): Record<string, T> =>
// 	arr.reduce(
// 		(acc, item) => {
// 			acc[item[key] as unknown as string] = item;
// 			return acc;
// 		},
// 		{} as Record<string, T>
// 	);

export interface SpjGroupedItem {
	kodeUrut: string;
	kode: string;
	uraian: string;
	isGroup: boolean;
	level: number;
	pagu: number;
	kodeRekening?: string;
	anggaran: number[];
	sisa: number[];
	realisasi: number[];
	lsGaji: number[];
	lsLain: number[];
	upGuTu: number[];
	realisasiTotal: number[];
	lsGajiTotal: number[];
	lsLainTotal: number[];
	upGuTuTotal: number[];
}

export const getLaporanSpj = async (
	query: { tahun?: number; skpdId: string },
	session: SessionUser & { skpdId?: string }
) => {
	const { tahun = new Date().getFullYear() } = query;

	const skpdId = query.skpdId || session?.skpdId || '';

	const [dataSkpd, spjList] = await db.transaction(async (tx) => {
		const skpd = await findSkpdKepalaBySkpd({ skpdId, client: tx });
		const spjList = await findManySpj({ query: { tahun, skpdId }, client: tx });
		return [skpd, spjList] as const;
	});

	if (!spjList || spjList.length === 0) {
		throw new AppError({
			message: 'Data Spj tidak ditemukan.',
			errorCode: 'NOT_FOUND',
			statusCode: 404
		});
	}
	const data = spjList.reduce((acc: Record<string, SpjGroupedItem[]>, item) => {
		const partsUrut = item.kodeUrut.split('-');
		const kodeBku = partsUrut.at(0);
		const kodeAkun = partsUrut.at(5);

		if (!kodeBku) {
			return acc;
		}
		let isGroup = !!item.kode;
		let level = partsUrut.length - 1;
		if (kodeAkun) {
			const partsAkun = kodeAkun?.split('.');
			isGroup = partsAkun.length < 6;
			level += partsAkun.length - 1;
		}
		if (kodeBku === 'bku.001' && item.kode?.startsWith('5')) {
			const partsAkun = item.kode?.split('.');
			isGroup = partsAkun.length < 3;
			level += partsAkun.length - 1;
		}

		const spjItem: SpjGroupedItem = {
			level,
			kodeUrut: item.kodeUrut,
			isGroup,
			anggaran: item.anggaran,
			sisa: item.sisa,
			realisasi: item.realisasi,
			lsGaji: item.lsGaji,
			lsLain: item.lsLain,
			upGuTu: item.upGuTu,
			realisasiTotal: item.realisasiTotal,
			lsGajiTotal: item.lsGajiTotal,
			lsLainTotal: item.lsLainTotal,
			upGuTuTotal: item.upGuTuTotal,
			kode: item.kode || '',
			uraian: item.uraian || '',
			pagu: item.pagu || 0
		};
		if (!acc[kodeBku]) {
			acc[kodeBku] = [spjItem];
		} else {
			acc[kodeBku].push(spjItem);
		}

		return acc;
	}, {});

	return {
		namaSkpd: dataSkpd?.skpd?.nama || '',
		kodeSkpd: dataSkpd?.skpd?.kode || '',
		nipKepalaSkpd: dataSkpd?.nipKepalaSkpd || '',
		jabatanKepalaSkpd: dataSkpd?.jabatanKepalaSkpd || '',
		pangkatKepalaSkpd: dataSkpd?.pangkatKepalaSkpd || '',
		spj: data
	};
};
