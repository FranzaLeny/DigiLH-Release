import type { ReactNode } from 'react';

import { formatLongDate } from '@/shared/utils/date';
import type {
	JadwalHarian,
	ReportPresensiPengaturan,
	ReportPresensiPengaturanItem
} from '../../types';

type ItemOrParent = (ReportPresensiPengaturanItem | ReportPresensiPengaturan) & {
	jadwalHarian?: JadwalHarian[];
};

const HARI_LABELS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

type ReportSettingsInfoProps = {
	pengaturan?: ReportPresensiPengaturan;
	tanggal?: string;
	bulan?: number;
	tahun?: number;
};

export const ReportSettingsInfo = ({
	pengaturan,
	tanggal,
	bulan,
	tahun
}: ReportSettingsInfoProps) => {
	if (!pengaturan) return null;

	const items = pengaturan.items?.length > 0 ? pengaturan.items : [pengaturan];
	const jadwalHarian = pengaturan.jadwalHarian || [];

	const isDaily = !!tanggal;
	let targetDay = -1;
	let lastDateStr = 'Sekarang';

	if (isDaily && tanggal) {
		const parts = tanggal.split('-');
		if (parts.length === 3) {
			const year = Number.parseInt(parts[0], 10);
			const month = Number.parseInt(parts[1], 10);
			targetDay = new Date(year, month - 1, Number.parseInt(parts[2], 10)).getDay();

			const lastDay = new Date(year, month, 0).getDate();
			lastDateStr = formatLongDate(
				`${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`
			);
		}
	} else if (bulan && tahun) {
		const lastDay = new Date(tahun, bulan, 0).getDate();
		lastDateStr = formatLongDate(
			`${tahun}-${String(bulan).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`
		);
	}

	const getGroupedJadwal = (item: ItemOrParent) => {
		const itemJadwal = item.jadwalHarian || [];
		if (itemJadwal.length === 0) return [];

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

		return Object.values(groupedJadwal).sort((a, b) => Number(a.isLibur) - Number(b.isLibur));
	};

	const getGlobalGroupedJadwal = () => {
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
		return Object.values(groupedJadwal).sort((a, b) => Number(a.isLibur) - Number(b.isLibur));
	};

	if (isDaily) {
		const item = items[0];
		const jadwalHariIni = jadwalHarian.find((j) => j.hari === targetDay);
		const isLiburHariIni =
			jadwalHariIni && (jadwalHariIni.isLibur === 1 || jadwalHariIni.isLibur === true);

		let jamStr = '';
		if (isLiburHariIni) {
			jamStr = 'Hari Libur';
		} else {
			const jMasuk = jadwalHariIni ? jadwalHariIni.jamMasuk : item.jamMasuk;
			const jIstMulai = jadwalHariIni ? jadwalHariIni.jamIstirahatMulai : item.jamIstirahatMulai;
			const jIstSelesai = jadwalHariIni ? jadwalHariIni.jamIstirahatSelesai : item.jamIstirahatSelesai;
			const jPulang = jadwalHariIni ? jadwalHariIni.jamPulang : item.jamPulang;

			jamStr = `Masuk: ${jMasuk?.slice(0, 5) || '-'}`;
			if (jIstMulai && jIstSelesai && jIstMulai !== jIstSelesai) {
				jamStr += `, Istirahat: ${jIstMulai.slice(0, 5)} - ${jIstSelesai.slice(0, 5)}`;
			}
			jamStr += `, Pulang: ${jPulang?.slice(0, 5) || '-'}`;
		}

		const tanggalStr = tanggal ? formatLongDate(tanggal) : '';
		return (
			<p>
				Jam kerja untuk tanggal <span className='font-semibold'>{tanggalStr}</span> dengan jadwal{' '}
				{jamStr}.
			</p>
		);
	}

	const resultItems = [] as { id: string; text: ReactNode }[];

	items.forEach((item, idx) => {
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

		resultItems.push({
			id: `item-${item.id || idx}`,
			text: (
				<span>
					Jam kerja untuk periode <span className='font-semibold'>{periodeStr}</span> dengan jadwal{' '}
					{jamStr}.
				</span>
			)
		});

		const itemOverrides = getGroupedJadwal(item);
		itemOverrides.forEach((g, oIdx) => {
			g.days.sort((a, b) => a - b);
			const hariNames = g.days.map((d) => HARI_LABELS[d]).join(', ');
			if (items.length > 1) {
				resultItems.push({
					id: `override-${item.id || idx}-${oIdx}`,
					text: (
						<span>
							Jam kerja untuk periode <span className='font-semibold'>{periodeStr}</span> hari{' '}
							<span className='font-semibold'>{hariNames}</span>: {g.isLibur ? 'Libur' : g.jhStr}
						</span>
					)
				});
			} else {
				resultItems.push({
					id: `override-${item.id || idx}-${oIdx}`,
					text: (
						<span>
							Khusus Hari <span className='font-semibold'>{hariNames}</span>:{' '}
							{g.isLibur ? 'Libur' : g.jhStr}
						</span>
					)
				});
			}
		});
	});

	if (items.length === 1 && resultItems.length === 1 && jadwalHarian.length > 0) {
		getGlobalGroupedJadwal().forEach((g, oIdx) => {
			g.days.sort((a, b) => a - b);
			const hariNames = g.days.map((d) => HARI_LABELS[d]).join(', ');
			resultItems.push({
				id: `global-${oIdx}`,
				text: (
					<span>
						Khusus Hari <span className='font-semibold'>{hariNames}</span>:{' '}
						{g.isLibur ? 'Libur' : g.jhStr}
					</span>
				)
			});
		});
	}

	return (
		<ol className='list-decimal space-y-0.5 pl-4'>
			{resultItems.map((ri) => (
				<li key={ri.id}>{ri.text}</li>
			))}
		</ol>
	);
};
