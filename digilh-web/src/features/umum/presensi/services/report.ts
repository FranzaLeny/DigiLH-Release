import { apiGet } from '@/shared/lib/api-client';
import { formatLongDate } from '@/shared/utils/date';
import { API_REPORT_PATH } from '../constants';
import type {
	JadwalHarian,
	PresensiReportBulanan,
	PresensiReportHarian,
	PresensiReportHariLiburItem,
	ReportPresensiPengaturan,
	ReportPresensiPengaturanItem
} from '../types';

type PengaturanItemWithJadwal = ReportPresensiPengaturanItem & { jadwalHarian?: JadwalHarian[] };

export const getPresensiReportHarian = async (
	params: { skpdId?: string; pengaturanId?: string; tanggal?: string },
	signal?: AbortSignal
) => {
	return await apiGet<PresensiReportHarian>(`${API_REPORT_PATH}/harian`, { signal, params });
};

export const getPresensiReportBulanan = async (
	params: {
		skpdId?: string;
		pengaturanId?: string;
		bulan?: number;
		tahun?: number;
		pegawaiId?: string;
	},
	signal?: AbortSignal
) => {
	return await apiGet<PresensiReportBulanan>(`${API_REPORT_PATH}/bulanan`, { signal, params });
};

export const getHariLiburMapped = (
	hariLibur: PresensiReportHariLiburItem[]
): { dateFormatted: string; keterangan: string; tipe: string }[] => {
	const grouped: { dateFormatted: string; keterangan: string; tipe: string }[] = [];
	const groups: Record<string, { tipe: string; dates: string[] }> = {};
	for (const hl of hariLibur) {
		if (!groups[hl.keterangan]) {
			groups[hl.keterangan] = { tipe: hl.tipe, dates: [] };
		}
		groups[hl.keterangan].dates.push(hl.tanggal);
	}

	for (const [keterangan, group] of Object.entries(groups)) {
		const days = group.dates.map((d) => parseInt(d.split('-')[2], 10));
		const firstDate = group.dates[0];
		const parts = firstDate.split('-');
		const monthIdx = parseInt(parts[1], 10) - 1;
		const year = parts[0];
		const BULAN_LABELS = [
			'Januari',
			'Februari',
			'Maret',
			'April',
			'Mei',
			'Juni',
			'Juli',
			'Agustus',
			'September',
			'Oktober',
			'November',
			'Desember'
		];
		const monthName = BULAN_LABELS[monthIdx];

		const formatDayRanges = (daysList: number[]): string => {
			if (daysList.length === 0) return '';
			const sorted = [...daysList].sort((a, b) => a - b);
			const ranges: string[] = [];
			let start = sorted[0];
			let prev = sorted[0];

			for (let i = 1; i <= sorted.length; i++) {
				const current = sorted[i];
				if (current === prev + 1) {
					prev = current;
				} else {
					if (start === prev) {
						ranges.push(`${start}`);
					} else {
						ranges.push(`${start} sd ${prev}`);
					}
					start = current;
					prev = current;
				}
			}
			return ranges.join(', ');
		};

		const dayRanges = formatDayRanges(days);
		const dateFormatted = `${dayRanges} ${monthName} ${year}`;
		grouped.push({ keterangan, tipe: group.tipe, dateFormatted });
	}
	return grouped;
};

export const getJadwalKerjaListShared = (args: {
	pengaturan?: ReportPresensiPengaturan;
	bulan: number;
	tahun: number;
}): string[] => {
	if (!args.pengaturan) return [];
	const pengaturan = args.pengaturan;
	const items = pengaturan.items?.length > 0 ? pengaturan.items : [pengaturan];
	const jadwalHarian = pengaturan.jadwalHarian || [];

	const lastDay = new Date(args.tahun, args.bulan, 0).getDate();
	const lastDateStr = formatLongDate(
		`${args.tahun}-${String(args.bulan).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`
	);

	const resultStrings: string[] = [];

	items.forEach((item) => {
		const startStr = item.tanggalMulai ? formatLongDate(item.tanggalMulai) : '';
		const endStr = item.tanggalBerakhir ? formatLongDate(item.tanggalBerakhir) : lastDateStr;
		const periodeStr = `${startStr} s/d ${endStr}`;

		let jamStr = `Masuk: ${item.jamMasuk?.slice(0, 5) || '-'}`;
		if (
			item.jamIstirahatMulai &&
			item.jamIstirahatSelesai &&
			item.jamIstirahatMulai !== item.jamIstirahatSelesai
		) {
			jamStr += `, Istirahat: ${item.jamIstirahatMulai.slice(0, 5)} - ${item.jamIstirahatSelesai.slice(0, 5)}`;
		}
		jamStr += `, Pulang: ${item.jamPulang?.slice(0, 5) || '-'}`;

		resultStrings.push(`Jam kerja untuk periode ${periodeStr} dengan jadwal ${jamStr}.`);

		const itemJadwal = (item as PengaturanItemWithJadwal).jadwalHarian || [];
		if (itemJadwal.length > 0) {
			const groupedJadwal: Record<string, { isLibur: boolean; jhStr: string; days: number[] }> = {};
			for (const jh of itemJadwal) {
				if (jh.isLibur === 1 || jh.isLibur === true) {
					const key = 'libur';
					if (!groupedJadwal[key]) groupedJadwal[key] = { isLibur: true, jhStr: '', days: [] };
					groupedJadwal[key].days.push(jh.hari);
				} else {
					const isSameAsGlobal =
						jh.jamMasuk === item.jamMasuk &&
						jh.jamPulang === item.jamPulang &&
						(jh.jamIstirahatMulai || '') === (item.jamIstirahatMulai || '') &&
						(jh.jamIstirahatSelesai || '') === (item.jamIstirahatSelesai || '');

					if (isSameAsGlobal) continue;

					const key = `${jh.jamMasuk}|${jh.jamIstirahatMulai}|${jh.jamIstirahatSelesai}|${jh.jamPulang}`;
					if (!groupedJadwal[key]) {
						let jhStr = `Masuk: ${jh.jamMasuk?.slice(0, 5) || '-'}`;
						if (
							jh.jamIstirahatMulai &&
							jh.jamIstirahatSelesai &&
							jh.jamIstirahatMulai !== jh.jamIstirahatSelesai
						) {
							jhStr += `, Istirahat: ${jh.jamIstirahatMulai.slice(0, 5)} - ${jh.jamIstirahatSelesai.slice(0, 5)}`;
						}
						jhStr += `, Pulang: ${jh.jamPulang?.slice(0, 5) || '-'}`;
						groupedJadwal[key] = { isLibur: false, jhStr, days: [] };
					}
					groupedJadwal[key].days.push(jh.hari);
				}
			}

			const sortedGroups = Object.values(groupedJadwal).sort(
				(a, b) => Number(a.isLibur) - Number(b.isLibur)
			);
			sortedGroups.forEach((g) => {
				g.days.sort((a, b) => a - b);
				const HARI_LABELS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
				const hariNames = g.days.map((d) => HARI_LABELS[d]).join(', ');
				if (items.length > 1) {
					if (g.isLibur) {
						resultStrings.push(`Jam kerja untuk periode ${periodeStr} hari ${hariNames}: Libur`);
					} else {
						resultStrings.push(`Jam kerja untuk periode ${periodeStr} hari ${hariNames}: ${g.jhStr}`);
					}
				} else {
					if (g.isLibur) {
						resultStrings.push(`Khusus Hari ${hariNames}: Libur`);
					} else {
						resultStrings.push(`Khusus Hari ${hariNames}: ${g.jhStr}`);
					}
				}
			});
		}
	});

	if (items.length === 1 && resultStrings.length === 1 && jadwalHarian.length > 0) {
		const groupedJadwal: Record<string, { isLibur: boolean; jhStr: string; days: number[] }> = {};
		for (const jh of jadwalHarian) {
			if (jh.isLibur === 1 || jh.isLibur === true) {
				const key = 'libur';
				if (!groupedJadwal[key]) groupedJadwal[key] = { isLibur: true, jhStr: '', days: [] };
				groupedJadwal[key].days.push(jh.hari);
			} else {
				const isSameAsGlobal =
					jh.jamMasuk === pengaturan.jamMasuk &&
					jh.jamPulang === pengaturan.jamPulang &&
					(jh.jamIstirahatMulai || '') === (pengaturan.jamIstirahatMulai || '') &&
					(jh.jamIstirahatSelesai || '') === (pengaturan.jamIstirahatSelesai || '');

				if (isSameAsGlobal) continue;

				const key = `${jh.jamMasuk}|${jh.jamIstirahatMulai}|${jh.jamIstirahatSelesai}|${jh.jamPulang}`;
				if (!groupedJadwal[key]) {
					let jhStr = `Masuk: ${jh.jamMasuk?.slice(0, 5) || '-'}`;
					if (
						jh.jamIstirahatMulai &&
						jh.jamIstirahatSelesai &&
						jh.jamIstirahatMulai !== jh.jamIstirahatSelesai
					) {
						jhStr += `, Istirahat: ${jh.jamIstirahatMulai.slice(0, 5)} - ${jh.jamIstirahatSelesai.slice(0, 5)}`;
					}
					jhStr += `, Pulang: ${jh.jamPulang?.slice(0, 5) || '-'}`;
					groupedJadwal[key] = { isLibur: false, jhStr, days: [] };
				}
				groupedJadwal[key].days.push(jh.hari);
			}
		}

		const sortedGroups = Object.values(groupedJadwal).sort(
			(a, b) => Number(a.isLibur) - Number(b.isLibur)
		);
		sortedGroups.forEach((g) => {
			g.days.sort((a, b) => a - b);
			const HARI_LABELS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
			const hariNames = g.days.map((d) => HARI_LABELS[d]).join(', ');
			if (g.isLibur) {
				resultStrings.push(`Khusus Hari ${hariNames}: Libur`);
			} else {
				resultStrings.push(`Khusus Hari ${hariNames}: ${g.jhStr}`);
			}
		});
	}

	return resultStrings;
};
