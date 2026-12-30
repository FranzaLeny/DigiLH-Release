/// <reference lib="webworker" />

import { initWorkbook, writeWorkbookBuffer } from '@/shared/utils/excel';
import { DEFAULT_TAPD_ANGGOTA } from '../../constants';
import type {
	LapRkaPendapatan,
	LapRkaSubGiat,
	LapRkaSubGiatItem,
	LapRkaSubGiatRinciItem,
	LapRkaTapdAnggota,
	ReportSettings
} from '../../types';
import { generateSheetSettings } from './helpers';
import { generateSheetRkaPendapatan } from './rka-pendapatan';
import { generateSheetRekapBelanja } from './rka-rekap-bl';
import { generateSheetRkaRinci } from './rka-rinci';
import { generateSheetRkaSkpd } from './rka-skpd';

type ExportPayload = {
	pendapatan?: LapRkaPendapatan;
	dataSubKegiatan?: LapRkaSubGiat;
	laporanItems?: 'all' | ('skpd' | 'rekapBl' | 'rincian' | 'pendapatan')[];
	withEmpty?: boolean;
};

const generateDummyRincian = (data: LapRkaSubGiatItem[]) => {
	const dummyRincian: LapRkaSubGiatRinciItem[] = [];
	if (data?.length > 1) {
		const uniqueHeaders = new Map<string, LapRkaSubGiatRinciItem>();

		data.forEach((sg) => {
			sg.rincian?.forEach((r) => {
				const dummyItem: Partial<LapRkaSubGiatRinciItem> = {
					uraian:
						r.group === 7
							? 'Kelompok Belanja'
							: r.group === 8
								? 'Keterangan Belanja'
								: r.group === 9
									? 'Rincian Belanja'
									: r.uraian,
					totalHarga: 0,
					totalHargaMurni: 0,
					selisih: 0,
					koefisien: '',
					koefisienMurni: '',
					hargaSatuan: 0,
					hargaSatuanMurni: 0,
					volume: [],
					satuan: 'Satuan',
					satuanMurni: '',
					pajak: 0,
					pajakMurni: 0
				};
				const kode = r.kode + r.group;
				if (!uniqueHeaders.has(kode)) uniqueHeaders.set(kode, { ...r, ...dummyItem });
			});
		});

		const sortedUniqueHeaders = Array.from(uniqueHeaders.values()).sort((a, b) =>
			a.kode.localeCompare(b.kode)
		);

		sortedUniqueHeaders.forEach((h) => {
			dummyRincian.push(h);
		});
	}
	return dummyRincian;
};

const resolveTapd = (tapd?: LapRkaTapdAnggota[] | null): LapRkaTapdAnggota[] =>
	tapd && tapd.length > 0 ? tapd : DEFAULT_TAPD_ANGGOTA;

self.onmessage = async (
	e: MessageEvent<{ payload: ExportPayload; isPerubahan: boolean; settings?: ReportSettings }>
) => {
	try {
		const { payload, isPerubahan, settings } = e.data;
		const workbook = initWorkbook({
			category: 'perencanaan',
			keywords: 'rka',
			title: `${isPerubahan ? 'RKAP' : 'RKA'}`
		});

		const resolvedTapd = resolveTapd(
			payload.dataSubKegiatan?.anggotaTapd?.length
				? payload.dataSubKegiatan.anggotaTapd
				: payload.pendapatan?.anggotaTapd
		);

		generateSheetSettings({
			workbook,
			namaTtd: settings?.namaKepalaSkpd,
			namaSkpd:
				payload.dataSubKegiatan?.subKegiatanList?.[0]?.namaSkpd ||
				payload.pendapatan?.rkaSkpd?.namaSkpd,
			nipTtd: settings?.nipKepalaSkpd,
			jabatanTtd: settings?.jabatanKepalaSkpd,
			pangkatTtd: settings?.pangkatKepalaSkpd,
			anggotaTapd: resolvedTapd,
			tahun: payload.dataSubKegiatan?.rkaJadwal?.tahun || payload.pendapatan?.rkaJadwal?.tahun || 2026
		});

		const hasGenRincian = payload.laporanItems === 'all' || payload.laporanItems?.includes('rincian');
		const hasGenSkpd = payload.laporanItems === 'all' || payload.laporanItems?.includes('skpd');
		const hasGenRekapBl = payload.laporanItems === 'all' || payload.laporanItems?.includes('rekapBl');
		const hasGenPendapatan =
			payload.laporanItems === 'all' || payload.laporanItems?.includes('pendapatan');
		const excelFormulaType = settings?.excelFormulaType || 'subtotal';

		if (payload.dataSubKegiatan && payload.pendapatan && hasGenSkpd) {
			await generateSheetRkaSkpd(workbook, payload.dataSubKegiatan, payload.pendapatan, isPerubahan, {
				hasRincianSheet: !!hasGenRincian,
				hasPendapatanSheet: !!hasGenPendapatan,
				excelFormulaType
			});
		}

		if (payload.pendapatan && hasGenPendapatan) {
			const isJadwalPerubahan = Boolean(
				payload.dataSubKegiatan?.rkaJadwal?.isPerubahan || payload.pendapatan?.rkaJadwal?.isPerubahan
			);
			await generateSheetRkaPendapatan({
				workbook,
				dataPendapatan: payload.pendapatan,
				isPerubahan,
				excelFormulaType,
				isJadwalPerubahan
			});
		}

		if (payload.dataSubKegiatan && hasGenRekapBl) {
			await generateSheetRekapBelanja(
				workbook,
				payload.dataSubKegiatan,
				isPerubahan,
				excelFormulaType,
				!!hasGenRincian
			);
		}

		if (payload.dataSubKegiatan?.subKegiatanList && hasGenRincian) {
			const isJadwalPerubahan = Boolean(
				payload.dataSubKegiatan?.rkaJadwal?.isPerubahan || payload.pendapatan?.rkaJadwal?.isPerubahan
			);
			let dummyRincian: LapRkaSubGiatRinciItem[] = [];

			for (let i = 0; i < payload.dataSubKegiatan.subKegiatanList.length; i++) {
				const rincianGiat = payload.dataSubKegiatan.subKegiatanList[i];
				const isEmptyRincian = rincianGiat.rincian.length <= 3;

				if (!payload.withEmpty && isEmptyRincian) {
					continue;
				}
				if (isEmptyRincian && dummyRincian.length === 0) {
					dummyRincian = generateDummyRincian(payload.dataSubKegiatan.subKegiatanList);
					rincianGiat.rincian = dummyRincian;
				} else if (dummyRincian.length > 0 && isEmptyRincian) {
					rincianGiat.rincian = dummyRincian;
				}
				// if (i > 0) break; // TODO: Remove this if we want to export all rincian

				await generateSheetRkaRinci({
					workbook,
					itemGiat: rincianGiat,
					numGiat: i + 1,
					isPerubahan,
					excelFormulaType,
					tapdCount: resolveTapd(payload.dataSubKegiatan.anggotaTapd).length,
					isJadwalPerubahan,
					isDummy: isEmptyRincian
				});
			}
		}

		const rkaSkpd = payload.dataSubKegiatan?.rkaSkpd || payload.pendapatan?.rkaSkpd;
		const docCode = isPerubahan ? 'RKAP' : 'RKA';
		const fileName = `${docCode}_${rkaSkpd?.kodeSkpd || 'SKPD'}_${rkaSkpd?.namaSkpd || 'Laporan'}`;

		const { buffer, fileName: cleanFileName } = await writeWorkbookBuffer(workbook, fileName);

		self.postMessage({ buffer, fileName: cleanFileName }, [buffer]);
	} catch (error) {
		self.postMessage({ error: error instanceof Error ? error.message : String(error) });
	}
};
