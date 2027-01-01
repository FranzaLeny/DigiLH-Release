import type { Workbook } from 'exceljs';

import { generateSheetSettings } from '@/features/perencanaan/rka-laporan/services/excel/helpers';
import type { ReportSettings } from '@/features/perencanaan/rka-laporan/types';
import type { LaporanRakGroup } from '../../schema';
import { generateSheetRakBlSubGiat } from './rak-bl-sub-giat';
import { generateSheetRakRekapBelanja } from './rak-rekap-belanja';

export type RakExportOptions = {
	emptyMonths?: boolean;
	protectPassword?: string;
	subTahapLabel?: string;
};

const PASSWORD_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const generateRandomProtectPassword = (minLength = 3, maxLength = 6): string => {
	const range = maxLength - minLength + 1;
	const lengthBytes = new Uint32Array(1);
	crypto.getRandomValues(lengthBytes);
	const length = minLength + (lengthBytes[0] % range);

	const charBytes = new Uint32Array(length);
	crypto.getRandomValues(charBytes);
	return Array.from(charBytes, (value) => PASSWORD_CHARS[value % PASSWORD_CHARS.length]).join('');
};

export const generateRakWorkbook = async (
	workbook: Workbook,
	groups: LaporanRakGroup[],
	tahun: number,
	settings?: ReportSettings,
	options?: RakExportOptions
) => {
	const validGroups = groups.filter((group) => group.laporan.some((item) => !item.isGroup));
	const effectiveGroups = validGroups.length > 0 ? validGroups : groups;
	const firstGroup = effectiveGroups[0];
	const effectivePassword = options?.emptyMonths
		? options.protectPassword || generateRandomProtectPassword(3, 6)
		: options?.protectPassword;
	const subTahapLabel =
		options?.subTahapLabel ??
		(firstGroup?.isPerubahan !== undefined
			? firstGroup.isPerubahan === 1
				? 'PERGESERAN'
				: 'RAK'
			: 'PERGESERAN APBD');

	// 1. Sheet SETTINGS (paling pertama, sekaligus menyimpan password proteksi jika form)
	await generateSheetSettings({
		workbook,
		namaSkpd: firstGroup?.skpd,
		tahun,
		tanggalTtd: settings?.tanggalTtd,
		jabatanTtd: settings?.jabatanKepalaSkpd,
		namaTtd: settings?.namaKepalaSkpd,
		nipTtd: settings?.nipKepalaSkpd,
		pangkatTtd: settings?.pangkatKepalaSkpd,
		lokasiTtd: settings?.lokasiTtd,
		withTapd: false,
		docKey: 'rak',
		protectPassword: effectivePassword
	});

	// 2. Sheet Rekapitulasi RAK Belanja (jika ada data)
	if (validGroups.length > 0) {
		await generateSheetRakRekapBelanja(workbook, validGroups, tahun, settings, {
			subTahapLabel,
			protectPassword: effectivePassword
		});
	}

	// 3. Sheets per Sub Kegiatan (Belanja Sub Kegiatan)
	for (let index = 0; index < validGroups.length; index++) {
		await generateSheetRakBlSubGiat({
			workbook,
			group: validGroups[index],
			index,
			tahun,
			settings,
			emptyMonths: options?.emptyMonths,
			protectPassword: effectivePassword
		});
	}
};
