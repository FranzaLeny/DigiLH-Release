/// <reference lib="webworker" />

import type { ReportSettings } from '@/features/perencanaan/rka-laporan/types';
import { initWorkbook, writeWorkbookBuffer } from '@/shared/utils/excel';
import type { LaporanRakGroup } from '../../schema';
import { generateRakWorkbook, type RakExportOptions } from './rak-laporan';

self.onmessage = async (
	e: MessageEvent<{
		groups: LaporanRakGroup[];
		tahun: number;
		settings?: ReportSettings;
		namaSkpd?: string;
		options?: RakExportOptions;
	}>
) => {
	try {
		const { groups, tahun, settings, namaSkpd, options } = e.data;
		const isForm = Boolean(options?.emptyMonths);
		const workbook = initWorkbook({
			category: 'keuangan',
			keywords: isForm ? 'form rak' : 'rak',
			title: isForm ? 'Form RAK' : 'Laporan RAK'
		});

		await generateRakWorkbook(workbook, groups, tahun, settings, options);

		const cleanSkpd = namaSkpd?.replace(/[^a-zA-Z0-9]/g, '_') || 'SKPD';
		const filePrefix = isForm ? 'Form_RAK' : 'Laporan_RAK';
		const fileName = `${filePrefix}_${tahun}_${cleanSkpd}.xlsx`;

		const { buffer, fileName: finalFileName } = await writeWorkbookBuffer(workbook, fileName);

		self.postMessage({ buffer, fileName: finalFileName }, [buffer]);
	} catch (error) {
		self.postMessage({
			error: error instanceof Error ? error.message : 'Gagal menghasilkan file Excel RAK'
		});
	}
};
