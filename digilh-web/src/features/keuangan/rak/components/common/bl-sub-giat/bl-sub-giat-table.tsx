import type { LaporanRakItem } from '../../../schema';

type BlSubGiatTableProps = {
	items: LaporanRakItem[];
	totalPagu: number;
	totalRak: number;
	totalSisa: number;
	monthlyTotals: number[];
	triwulanTotals: number[];
	semesterTotals: number[];
};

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

export const BlSubGiatTable = ({
	items,
	totalPagu,
	totalRak,
	totalSisa,
	monthlyTotals,
	triwulanTotals,
	semesterTotals
}: BlSubGiatTableProps) => {
	return (
		<table className='table-print'>
			<thead className='text-center font-bold'>
				{/* Baris Header 1 */}
				<tr>
					<th rowSpan={3}>Kode Rekening</th>
					<th rowSpan={3}>Uraian</th>
					<th rowSpan={3}>Pagu</th>
					<th rowSpan={3}>Total Rak</th>
					<th colSpan={6}>Semester I</th>
					<th colSpan={6}>Semester II</th>
					<th rowSpan={3}>Sisa</th>
				</tr>
				{/* Baris Header 2 */}
				<tr>
					<th colSpan={3}>Triwulan I</th>
					<th colSpan={3}>Triwulan II</th>
					<th colSpan={3}>Triwulan III</th>
					<th colSpan={3}>Triwulan IV</th>
				</tr>
				{/* Baris Header 3: 12 Bulan */}
				<tr>
					{MONTH_NAMES.map((month) => (
						<th key={month}>{month}</th>
					))}
				</tr>
			</thead>
			<tbody>
				{items.length ? (
					items.map((item) => {
						const sisa = (item.nilai || item.nilaiRak || 0) - (item.nilaiRak || 0);
						return (
							<tr
								className={
									item.isGroup
										? 'bg-muted/30 font-bold print:bg-gray-100'
										: 'hover:bg-muted/20 transition-colors'
								}
								key={item.id}
							>
								<td className='whitespace-nowrap'>{item.kodeAkun}</td>
								<td className='max-w-50 min-w-45'>{item.namaAkun}</td>
								<td>{formatRp(item.nilai || item.nilaiRak)}</td>
								<td>{formatRp(item.nilaiRak)}</td>
								<td>{formatRp(item.rak?.[0])}</td>
								<td>{formatRp(item.rak?.[1])}</td>
								<td>{formatRp(item.rak?.[2])}</td>
								<td>{formatRp(item.rak?.[3])}</td>
								<td>{formatRp(item.rak?.[4])}</td>
								<td>{formatRp(item.rak?.[5])}</td>
								<td>{formatRp(item.rak?.[6])}</td>
								<td>{formatRp(item.rak?.[7])}</td>
								<td>{formatRp(item.rak?.[8])}</td>
								<td>{formatRp(item.rak?.[9])}</td>
								<td>{formatRp(item.rak?.[10])}</td>
								<td>{formatRp(item.rak?.[11])}</td>
								<td>{formatRp(sisa)}</td>
							</tr>
						);
					})
				) : (
					<tr>
						<td
							className='border-foreground/30 text-muted-foreground border p-4 text-center'
							colSpan={17}
						>
							Tidak ada data rekening untuk sub kegiatan ini
						</td>
					</tr>
				)}
			</tbody>

			{/* Footer Tabel: 3 Baris Rekapitulasi */}
			{items.length > 0 && (
				<tfoot>
					{/* Baris 1: Rekap per Bulan */}
					<tr className='bg-muted/60 font-bold print:bg-gray-200'>
						<td colSpan={2}>JUMLAH ALOKASI KAS PER BULAN</td>
						<td>{formatRp(totalPagu)}</td>
						<td>{formatRp(totalRak)}</td>
						{monthlyTotals.map((tot, mIdx) => (
							<td key={`month-${mIdx}`}>{formatRp(tot)}</td>
						))}
						<td>{formatRp(totalSisa)}</td>
					</tr>

					{/* Baris 2: Rekap per Triwulan */}
					<tr className='bg-muted/60 font-bold print:bg-gray-200'>
						<td colSpan={2}>JUMLAH ALOKASI KAS BELANJA PER TRIWULAN</td>
						<td>{formatRp(totalPagu)}</td>
						<td>{formatRp(totalRak)}</td>
						<td colSpan={3}>{formatRp(triwulanTotals[0])}</td>
						<td colSpan={3}>{formatRp(triwulanTotals[1])}</td>
						<td colSpan={3}>{formatRp(triwulanTotals[2])}</td>
						<td colSpan={3}>{formatRp(triwulanTotals[3])}</td>
						<td>{formatRp(totalSisa)}</td>
					</tr>

					{/* Baris 3: Rekap per Semester */}
					<tr className='bg-muted/60 font-bold print:bg-gray-200'>
						<td colSpan={2}>JUMLAH ALOKASI KAS BELANJA PER SEMESTER</td>
						<td>{formatRp(totalPagu)}</td>
						<td>{formatRp(totalRak)}</td>
						<td colSpan={6}>{formatRp(semesterTotals[0])}</td>
						<td colSpan={6}>{formatRp(semesterTotals[1])}</td>
						<td>{formatRp(totalSisa)}</td>
					</tr>
				</tfoot>
			)}
		</table>
	);
};
