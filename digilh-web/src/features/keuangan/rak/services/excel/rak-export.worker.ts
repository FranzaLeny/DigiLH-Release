/// <reference lib="webworker" />

import type { ReportSettings } from '@/features/perencanaan/rka-laporan/types';
import { initWorkbook, writeWorkbookBuffer } from '@/shared/utils/excel';
import type { LaporanRakGroup } from '../../schema';
import { generateRakWorkbook } from './rak-laporan';

self.onmessage = async (
	e: MessageEvent<{
		groups: LaporanRakGroup[];
		tahun: number;
		settings?: ReportSettings;
		namaSkpd?: string;
	}>
) => {
	try {
		const { groups, tahun, settings, namaSkpd } = e.data;
		const workbook = initWorkbook({ category: 'keuangan', keywords: 'rak', title: 'Laporan RAK' });

		generateRakWorkbook(workbook, groups, tahun, settings);

		const cleanSkpd = namaSkpd?.replace(/[^a-zA-Z0-9]/g, '_') || 'SKPD';
		const fileName = `Laporan_RAK_${tahun}_${cleanSkpd}.xlsx`;

		const { buffer, fileName: finalFileName } = await writeWorkbookBuffer(workbook, fileName);

		self.postMessage({ buffer, fileName: finalFileName }, [buffer]);
	} catch (error) {
		self.postMessage({
			error: error instanceof Error ? error.message : 'Gagal menghasilkan file Excel RAK'
		});
	}
};
