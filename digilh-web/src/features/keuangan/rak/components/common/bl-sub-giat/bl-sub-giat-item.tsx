import type { LaporanRakGroup } from '../../../schema';
import { RakFooterTtd } from '../rak-footer-ttd';
import { BlSubGiatMetadata } from './bl-sub-giat-metadata';
import { BlSubGiatTable } from './bl-sub-giat-table';
import { RakFormulirHeader } from './bl-subgiat-formulir-header';

type BlSubGiatItemProps = { group: LaporanRakGroup; tahun: number };

export const BlSubGiatItem = ({ group, tahun }: BlSubGiatItemProps) => {
	// Hitung total alokasi kas dari data leaf
	const leafItems = group.laporan.filter((item) => !item.isGroup);
	const monthlyTotals = Array.from({ length: 12 }, (_, m) =>
		leafItems.reduce((acc, item) => acc + (item.rak?.[m] || 0), 0)
	);
	const totalPagu = leafItems.reduce((acc, item) => acc + (item.nilai || item.nilaiRak || 0), 0);
	const totalRak = leafItems.reduce((acc, item) => acc + (item.nilaiRak || 0), 0);
	const totalSisa = totalPagu - totalRak;

	// Triwulan & Semester
	const triwulanTotals = [
		monthlyTotals[0] + monthlyTotals[1] + monthlyTotals[2],
		monthlyTotals[3] + monthlyTotals[4] + monthlyTotals[5],
		monthlyTotals[6] + monthlyTotals[7] + monthlyTotals[8],
		monthlyTotals[9] + monthlyTotals[10] + monthlyTotals[11]
	];

	const semesterTotals = [
		triwulanTotals[0] + triwulanTotals[1],
		triwulanTotals[2] + triwulanTotals[3]
	];

	return (
		<div className='page-item print-container card space-y-2'>
			{/* 1. Header Formulir RAK Belanja */}
			<RakFormulirHeader docTitle='BELANJA' tahun={tahun} />

			{/* 2. Metadata Sub Kegiatan */}
			<BlSubGiatMetadata group={group} totalPagu={totalPagu} />

			{/* 3 & 4. Tabel RAK dengan 3 Tingkat Header dan 3 Baris Footer */}
			<BlSubGiatTable
				items={group.laporan}
				monthlyTotals={monthlyTotals}
				semesterTotals={semesterTotals}
				totalPagu={totalPagu}
				totalRak={totalRak}
				totalSisa={totalSisa}
				triwulanTotals={triwulanTotals}
			/>

			{/* 5. Blok Tanda Tangan */}
			<RakFooterTtd />
		</div>
	);
};
