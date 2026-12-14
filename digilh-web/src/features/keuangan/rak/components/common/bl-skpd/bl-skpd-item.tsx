'use client';

import { useMemo } from 'react';

import type { LaporanRakGroup } from '../../../schema';
import { buildRakRekapTree } from '../../../services/excel/rekap-tree-builder';
import { RakFooterTtd } from '../rak-footer-ttd';
import { BlSkpdFormulirHeader } from './bl-skpd-formulir-header';
import { BlSkpdTable } from './bl-skpd-table';

type BlSkpdItemProps = { groups: LaporanRakGroup[]; tahun: number };

export const BlSkpdItem = ({ groups, tahun }: BlSkpdItemProps) => {
	const flatTree = useMemo(() => buildRakRekapTree(groups), [groups]);
	const namaSkpd = groups[0]?.skpd || 'DINAS LINGKUNGAN HIDUP';

	// Compute overall totals from leaf items
	const { totalAnggaran, totalRakAll, monthTotals } = useMemo(() => {
		const mTotals = Array(12).fill(0);
		let tAnggaran = 0;
		let tRak = 0;

		flatTree.forEach((node) => {
			if (!node.isGroup) {
				tAnggaran += node.anggaran;
				tRak += node.totalRak;
				for (let m = 0; m < 12; m++) {
					mTotals[m] += node.rak[m] || 0;
				}
			}
		});

		return { totalAnggaran: tAnggaran, totalRakAll: tRak, monthTotals: mTotals };
	}, [flatTree]);

	return (
		<div className='print-container card space-y-2'>
			{/* 1. Header Formulir Rekapitulasi RAK Belanja */}
			<BlSkpdFormulirHeader namaSkpd={namaSkpd} tahun={tahun} />

			{/* 2. Tabel Rekap Belanja SKPD */}
			<BlSkpdTable
				flatTree={flatTree}
				monthTotals={monthTotals}
				totalAnggaran={totalAnggaran}
				totalRakAll={totalRakAll}
			/>

			{/* 3. Blok Tanda Tangan */}
			<RakFooterTtd />
		</div>
	);
};
