import type { Workbook } from 'exceljs';

import { generateSheetSettings } from '@/features/perencanaan/rka-laporan/services/excel/helpers';
import type { ReportSettings } from '@/features/perencanaan/rka-laporan/types';
import type { LaporanRakGroup } from '../../schema';
import { generateSheetRakBlSubGiat } from './rak-bl-sub-giat';
import { generateSheetRakRekapBelanja } from './rak-rekap-belanja';

export const generateRakWorkbook = (
	workbook: Workbook,
	groups: LaporanRakGroup[],
	tahun: number,
	settings?: ReportSettings
) => {
	// 1. Sheet SETTINGS
	generateSheetSettings({
		workbook,
		namaSkpd: groups[0]?.skpd,
		tahun,
		tanggalTtd: settings?.tanggalTtd,
		jabatanTtd: settings?.jabatanKepalaSkpd,
		namaTtd: settings?.namaKepalaSkpd,
		nipTtd: settings?.nipKepalaSkpd,
		pangkatTtd: settings?.pangkatKepalaSkpd,
		lokasiTtd: settings?.lokasiTtd,
		withTapd: false
	});

	// 2. Sheet Rekapitulasi RAK Belanja (jika ada data)
	if (groups.length > 0) {
		generateSheetRakRekapBelanja(workbook, groups, tahun, settings);
	}

	// 3. Sheets per Sub Kegiatan (Belanja Sub Kegiatan)
	groups.forEach((group, index) => {
		generateSheetRakBlSubGiat({ workbook, group, index, tahun, settings });
	});
};
