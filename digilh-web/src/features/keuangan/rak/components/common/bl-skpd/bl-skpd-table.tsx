import type { RakRekapNode } from '../../../services/excel/rekap-tree-builder';

const formatRp = (val: number | undefined | null) => {
	if (!val) return '-';
	if (val < 0) {
		return `(${Math.abs(val).toLocaleString('id-ID')})`;
	}
	return val.toLocaleString('id-ID');
};

const MONTH_NAMES = [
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

const getRowClass = (item: RakRekapNode): string => {
	switch (item.level) {
		case 0: // Urusan
			return 'not-dark:bg-[#D6E4F0] font-bold print:bg-[#D6E4F0]';
		case 1: // Bidang Urusan
			return 'not-dark:bg-[#F8D7BE] font-bold print:bg-[#F8D7BE]';
		case 2: // SKPD
		case 3: // Sub SKPD
		case 5: // Kegiatan
			return 'not-dark:bg-[#FCE4D6] font-bold print:bg-[#FCE4D6]';
		case 4: // Program
			return 'not-dark:bg-[#FFFFCC] font-bold print:bg-[#FFFFCC]';
		case 6: // Sub Kegiatan
			return 'font-semibold hover:bg-muted/20';
		case 7: // 5.1
			return 'not-dark:bg-[#FCE4D6] font-bold print:bg-[#FCE4D6]';
		case 8: // 5.1.xx
			return 'not-dark:bg-[#C5E0B4] font-bold print:bg-[#C5E0B4]';
		case 9: // 5.1.xx.xx
			return 'not-dark:bg-[#E4DFEC] font-bold print:bg-[#E4DFEC]';
		default:
			return item.isGroup ? 'font-bold bg-muted/20' : 'transition-colors hover:bg-muted/20';
	}
};

type BlSkpdTableProps = {
	flatTree: RakRekapNode[];
	totalAnggaran: number;
	totalRakAll: number;
	monthTotals: number[];
};

export const BlSkpdTable = ({
	flatTree,
	totalAnggaran,
	totalRakAll,
	monthTotals
}: BlSkpdTableProps) => {
	return (
		<table className='table-print'>
			<thead className='text-center font-bold print:bg-[#D9D9D9]'>
				<tr>
					<th className='whitespace-nowrap'>Kode Rekening</th>
					<th>Uraian</th>
					<th className='whitespace-nowrap'>Anggaran Tahun Ini</th>
					<th className='whitespace-nowrap'>Total RAK</th>
					{MONTH_NAMES.map((month) => (
						<th key={month}>{month}</th>
					))}
				</tr>
			</thead>
			<tbody>
				{flatTree.map((item) => (
					<tr className={getRowClass(item)} key={item.id}>
						<td className='whitespace-nowrap'>{item.kode}</td>
						<td className='max-w-50 min-w-45'>{item.uraian}</td>
						<td className='text-right whitespace-nowrap'>{formatRp(item.anggaran)}</td>
						<td className='text-right whitespace-nowrap'>{formatRp(item.totalRak)}</td>
						{item.rak.map((val, mIdx) => (
							<td className='text-right whitespace-nowrap' key={`m-${mIdx}`}>
								{formatRp(val)}
							</td>
						))}
					</tr>
				))}
			</tbody>
			<tfoot className='font-bold print:bg-[#D9D9D9]'>
				<tr>
					<td className='text-center' colSpan={2}>
						JUMLAH
					</td>
					<td className='text-right whitespace-nowrap'>{formatRp(totalAnggaran)}</td>
					<td className='text-right whitespace-nowrap'>{formatRp(totalRakAll)}</td>
					{monthTotals.map((tot, mIdx) => (
						<td className='text-right whitespace-nowrap' key={`total-${mIdx}`}>
							{formatRp(tot)}
						</td>
					))}
				</tr>
			</tfoot>
		</table>
	);
};
