import { AppError, resolveOrThrow } from '@core/utils/error';

import type { LapRkaBlSkpd, LapRkaBlSkpdQuery } from './rka-lap-bl-skpd.model';
import { findManyRinciTotalsForSkpd } from './rka-lap-bl-skpd.repository';
import {
	aggregateBlSkpdTree,
	buildBlSkpdTree,
	calculateSubGiatSums,
	flattenBlSkpdTree
} from './rka-lap-bl-skpd.tree';
import { findManySubGiatForLaporan } from './rka-lap-bl-sub-giat.repository';
import { resolveLaporanSignatures } from './rka-lap-shared.constants';
import { findRkaSkpdByIdForLaporan } from './rka-lap-shared.repository';

const fetchBlSkpdData = async (query: LapRkaBlSkpdQuery) => {
	const { rkaSkpdId, skpdId, jadwalId, withZeroData = true } = query;

	const rkaSkpd = await findRkaSkpdByIdForLaporan({
		id: rkaSkpdId,
		skpdId: rkaSkpdId ? undefined : skpdId,
		jadwalId: rkaSkpdId ? undefined : jadwalId
	});

	if (!rkaSkpd) {
		throw new AppError({
			message: 'Data laporan RKA belanja SKPD tidak ditemukan.',
			errorCode: 'DATA_NOT_FOUND',
			statusCode: 404
		});
	}

	const subKegiatanList = await findManySubGiatForLaporan({ rkaSkpdId: rkaSkpd.id, withZeroData });

	if (subKegiatanList.length === 0) {
		throw new AppError({
			message: 'Data laporan RKA belanja SKPD tidak ditemukan.',
			errorCode: 'DATA_NOT_FOUND',
			statusCode: 404
		});
	}

	const isPerubahan = rkaSkpd.jadwal?.isPerubahan === 1;

	return { rkaSkpd, subKegiatanList, isPerubahan };
};

export const getLaporanRkaBlSkpd = async (query: LapRkaBlSkpdQuery): Promise<LapRkaBlSkpd> => {
	return await resolveOrThrow(async () => {
		const { rkaSkpd, subKegiatanList, isPerubahan } = await fetchBlSkpdData(query);

		const subGiatIds = subKegiatanList.filter((d) => d.pagu || d.paguMurni).map((s) => s.id);
		const rinciTotals = await findManyRinciTotalsForSkpd({ subGiatIds });

		const subGiatSumsMap = calculateSubGiatSums(rinciTotals, subGiatIds, isPerubahan);
		const rootNode = buildBlSkpdTree(rkaSkpd, subKegiatanList, subGiatSumsMap);

		aggregateBlSkpdTree(rootNode);

		const flatList = flattenBlSkpdTree(rootNode);
		const signatures = resolveLaporanSignatures(rkaSkpd);

		return {
			belanjaList: flatList,
			rkaSkpd: {
				id: rkaSkpd.id,
				kodeSkpd: subKegiatanList[0].kodeSkpd,
				namaSkpd: subKegiatanList[0].namaSkpd,
				batasanPagu: rkaSkpd.batasanPagu,
				pagu: rkaSkpd.pagu ?? 0,
				paguMurni: rkaSkpd.paguMurni ?? 0
			},
			namaDaerah: rkaSkpd.daerah.namaDaerah?.replace('Kab. ', 'Kabupaten ') || '',
			kepalaSkpd: signatures.kepalaSkpd,
			anggotaTapd: signatures.anggotaTapd,
			rkaJadwal: {
				id: rkaSkpd.jadwal.id,
				namaSubTahap: rkaSkpd.jadwal.namaSubTahap,
				isPerubahan: rkaSkpd.jadwal.isPerubahan,
				tahun: rkaSkpd.jadwal.tahun,
				waktuMulai: rkaSkpd.jadwal.waktuMulai,
				waktuSelesai: rkaSkpd.jadwal.waktuSelesai
			}
		};
	});
};
