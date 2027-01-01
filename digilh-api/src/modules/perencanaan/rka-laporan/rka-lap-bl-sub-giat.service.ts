import { AppError, resolveOrThrow } from '@core/utils/error';
import { findManyAkunByCodes } from '@modules/perencanaan/akun/akun.repository';
import {
	appendJumlahSubKegiatanRow,
	flattenAkunHierarchy
} from '@modules/perencanaan/rka-sub-kegiatan-rinci/rka-sub-kegiatan-rinci.flatten';
import {
	buildAkunHierarchyTree,
	calculateBottomUpTotals
} from '@modules/perencanaan/rka-sub-kegiatan-rinci/rka-sub-kegiatan-rinci.tree';

import type {
	LapRkaSubGiat,
	LapRkaSubGiatDanaRaw,
	LapRkaSubGiatItem,
	LapRkaSubGiatItemRaw,
	LapRkaSubGiatOutput,
	LapRkaSubGiatOutputRaw,
	LapRkaSubGiatQuery,
	LapRkaSubGiatRinciItem,
	LapRkaSubGiatRinciItemRaw,
	LapRkaSubGiatSkpdRaw
} from './rka-lap-bl-sub-giat.model';
import {
	findManyRkaSubGiatRinciForLaporan,
	findManySubGiatForLaporan
} from './rka-lap-bl-sub-giat.repository';
import { resolveLaporanSignatures } from './rka-lap-shared.constants';
import { findRkaSkpdByIdForLaporan } from './rka-lap-shared.repository';

const mapOutput = (
	...params: (LapRkaSubGiatOutputRaw[] | null | undefined)[]
): LapRkaSubGiatOutput[] => {
	for (const param of params) {
		if (param?.length) {
			return param.map((i) => ({
				id: i.id,
				targetTeks: i.targetTeks || '',
				tolakUkur: i.tolakUkur || ''
			}));
		}
	}
	return [{ id: 'empty', targetTeks: '', tolakUkur: '' }];
};

export const mapSubKegiatanMetadata = (
	subGiatItem: Omit<LapRkaSubGiatItemRaw, 'rkaSubGiatDana'>,
	tahun: number,
	customDanaList: Array<LapRkaSubGiatDanaRaw & { paguRinci: number }>
): Omit<LapRkaSubGiatItem, 'rincian' | 'catatan'> => {
	const {
		kodeBidur,
		namaBidur,
		rkaSubGiatLokasi,
		rkaSubGiatOutput,
		rkaSubGiatTag,
		rkaGiat,
		rkaGiatMurni,
		rkaSubGiatMurni,
		jadwalId,
		...rest
	} = subGiatItem;
	const dataDana =
		[...customDanaList]
			?.sort((a, b) => (a.sipdId || 0) - (b.sipdId || 0))
			.map((d) => ({ id: d.id, nama: d.nama, pagu: d.pagu, paguRinci: d.paguRinci }))
			?.filter((d) => !!d.pagu || !!d.paguRinci) || [];

	const lokasiStr = rkaSubGiatLokasi
		?.map((l) =>
			[l.namaKabKota, l.namaCamat ? `Kec. ${l.namaCamat}` : null, l.namaLurah ? l.namaLurah : null]
				.filter(Boolean)
				.join(', ')
		)
		.filter(Boolean);
	return {
		...rest,
		kodeSubSkpd: rest.kodeSubSkpd || '',
		namaSubSkpd: rest.namaSubSkpd || '',
		kodeBidur,
		namaBidur,
		kodeUrusan: rest.kodeUrusan,
		namaUrusan: rest.namaUrusan,
		tahun: tahun,
		dana: dataDana,

		tag: rkaSubGiatTag?.map((i) => ({ id: i.id, tag: i.tag || '' })) || [],
		tagMurni: rkaSubGiatMurni?.rkaSubGiatTag?.map((i) => ({ id: i.id, tag: i.tag || '' })) || [],

		lokasi: lokasiStr || [],

		output: mapOutput(rkaSubGiatOutput),
		outputMurni: mapOutput(rkaSubGiatMurni?.rkaSubGiatOutput, rkaSubGiatOutput),
		capaian: mapOutput(rkaGiat?.rkaGiatCapaian),
		capaianMurni: mapOutput(rkaGiatMurni?.rkaGiatCapaian, rkaGiat?.rkaGiatCapaian),
		hasil: mapOutput(rkaGiat?.rkaGiatHasil, rkaGiat?.rkaGiatOutput),
		hasilMurni: mapOutput(
			rkaGiatMurni?.rkaGiatHasil,
			rkaGiatMurni?.rkaGiatOutput,
			rkaGiat?.rkaGiatHasil,
			rkaGiat?.rkaGiatOutput
		),
		outputGiat: mapOutput(rkaGiat?.rkaGiatOutput),
		outputGiatMurni: mapOutput(rkaGiatMurni?.rkaGiatOutput, rkaGiat?.rkaGiatOutput),

		sasaran: rkaGiat?.sasaran || '',
		sasaranMurni: rkaGiatMurni?.sasaran || ''
	};
};

const sortResultData = (data: LapRkaSubGiatItem[]) => {
	return [...data].sort((a, b) => {
		// 1. Cek apakah a dan b memiliki pagu atau pagu_murni (> 0 atau tidak null/undefined)
		const hasPaguA = Boolean((a.pagu && a.pagu > 0) || (a.paguMurni && a.paguMurni > 0));
		const hasPaguB = Boolean((b.pagu && b.pagu > 0) || (b.paguMurni && b.paguMurni > 0));

		// 2. Beri bobot: 1 jika ada pagu, 2 jika tidak ada
		const priorityA = hasPaguA ? 1 : 2;
		const priorityB = hasPaguB ? 1 : 2;

		// 3. Jika prioritas berbeda, taruh prioritas 1 lebih atas
		if (priorityA !== priorityB) return priorityA - priorityB;

		// 4. Jika prioritas sama, urutkan berdasarkan kodeSubGiat (Ascending)
		return String(a.kodeSubGiat).localeCompare(String(b.kodeSubGiat), undefined, {
			numeric: true // Memastikan urutan angka seperti 1.01.2 datang sebelum 1.01.10
		});
	});
};

const mapResultLaporanRkaSubGiat = ({
	lapSubGiatItem,
	rkaSkpd
}: {
	lapSubGiatItem: LapRkaSubGiatItem[];
	rkaSkpd: LapRkaSubGiatSkpdRaw;
}): LapRkaSubGiat => {
	const signatures = resolveLaporanSignatures(rkaSkpd);
	const sortedData = sortResultData(lapSubGiatItem);
	return {
		subKegiatanList: sortedData,
		rkaSkpd: {
			id: rkaSkpd.id,
			kodeSkpd: lapSubGiatItem[0].kodeSkpd,
			namaSkpd: lapSubGiatItem[0].namaSkpd,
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
};

export const getLaporanRkaSubGiat = async (query: LapRkaSubGiatQuery): Promise<LapRkaSubGiat> => {
	return await resolveOrThrow(async () => {
		const { rkaSubGiatId, rkaSkpdId, skpdId, jadwalId, withZeroData } = query;

		const subKegiatanList = await findManySubGiatForLaporan({
			rkaSubGiatId,
			rkaSkpdId,
			skpdId,
			jadwalId,
			withZeroData
		});

		if (rkaSubGiatId && subKegiatanList.length === 0) {
			throw new AppError({
				message: 'Data laporan RKA sub kegiatan tidak ditemukan.',
				errorCode: 'DATA_NOT_FOUND',
				statusCode: 404
			});
		}

		const targetRkaSkpdId =
			rkaSkpdId || (subKegiatanList.length > 0 ? subKegiatanList[0].rkaSkpdId : undefined);
		const rkaSkpd = await findRkaSkpdByIdForLaporan({
			id: targetRkaSkpdId,
			skpdId: targetRkaSkpdId ? undefined : skpdId,
			jadwalId: targetRkaSkpdId ? undefined : jadwalId
		});

		if (subKegiatanList.length === 0 || !rkaSkpd) {
			throw new AppError({
				message: 'Data laporan RKA sub kegiatan tidak ditemukan.',
				errorCode: 'DATA_NOT_FOUND',
				statusCode: 404
			});
		}

		const subGiatIds = subKegiatanList.map((s) => s.id);
		const akunLookup = new Map<string, { namaAkun: string; level: number }>();
		const allAkunCodes = new Set<string>();

		const rinciItems = await findManyRkaSubGiatRinciForLaporan({ subGiatIds });
		const rinciBySubGiatId = new Map<string, LapRkaSubGiatRinciItemRaw[]>();
		for (const _item of rinciItems) {
			const list = rinciBySubGiatId.get(_item.rkaSubGiatId);
			const item = {
				..._item,
				akunLevel: _item.akunLevel || 999,
				akunNama: _item.akunNama || '-',
				kelompokNama: _item.kelompokNama || '-',
				keteranganNama: _item.keteranganNama || '-',
				kelompokId: _item.kelompokId || '0',
				keteranganId: _item.keteranganId || '0',
				akunId: _item.akunId || '0',
				rkaSubGiatDanaId: _item.rkaSubGiatDanaId || '0'
			};
			if (list) {
				list.push(item);
			} else {
				rinciBySubGiatId.set(item.rkaSubGiatId, [item]);
			}
			const partsAkun = item.kodeAkun.split('.');
			akunLookup.set(item.kodeAkun, { namaAkun: item.akunNama, level: partsAkun.length });
			for (let i = 1; i < partsAkun.length; i++) {
				allAkunCodes.add(partsAkun.slice(0, i).join('.'));
			}
		}
		const akunList = await findManyAkunByCodes({ codes: [...allAkunCodes] });

		for (const a of akunList) {
			akunLookup.set(a.kodeAkun, { namaAkun: a.namaAkun, level: a.level });
		}

		const lapSubGiatItem: LapRkaSubGiatItem[] = [];
		const isPerubahan = rkaSkpd.jadwal?.isPerubahan === 1;

		for (const subGiatData of subKegiatanList) {
			const { rkaSubGiatDana, ...subGiatItem } = subGiatData;
			const subGiatRinciItems = rinciBySubGiatId.get(subGiatItem.id) || [];

			const { roots, mappedDanaList } = buildAkunHierarchyTree({
				subGiatRinciItems,
				akunLookup,
				rkaSubGiatDanaList: rkaSubGiatDana,
				kodeSubGiat: subGiatItem.kodeSubGiat
			});

			const { globalTotalHarga, globalTotalHargaMurni } = calculateBottomUpTotals(roots);

			const flattened = flattenAkunHierarchy(roots, isPerubahan, mappedDanaList);
			const rincianRowsWithTotal = appendJumlahSubKegiatanRow({
				rincianRows: flattened,
				subGiatId: subGiatItem.id,
				globalTotalHarga,
				globalTotalHargaMurni,
				isPerubahan
			});

			const rincianRows: LapRkaSubGiatRinciItem[] = rincianRowsWithTotal.map(
				({ isPaket: _ip, volumeMurni: _vm, lokusAkunTeks: _la, jenisBl: _jb, ...lapRow }) => lapRow
			);

			const subKegiatanMetadata = mapSubKegiatanMetadata(
				subGiatItem,
				rkaSkpd.jadwal.tahun,
				mappedDanaList
			);
			lapSubGiatItem.push({ ...subKegiatanMetadata, rincian: rincianRows, catatan: [] });
		}

		return mapResultLaporanRkaSubGiat({ lapSubGiatItem, rkaSkpd });
	});
};
