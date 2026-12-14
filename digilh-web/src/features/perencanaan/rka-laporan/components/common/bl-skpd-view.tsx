import { cn } from '@/shared/utils/css';
import { useReportSettings } from '../../hooks';
import type { LapRkaBlSkpd, LapRkaBlSkpdItem, ReportSettings } from '../../types';
import { formatNumber } from '../../utils';
import { FooterTtd } from './footer-ttd';
import { FormulirHeader } from './formulir-header';
import { TapdTable } from './tapd-table';

type BlSkpdViewProps = { data: LapRkaBlSkpd; isJadwalPerubahan: boolean };

const formatPagu = (pagu: number, hasValue?: boolean) => {
	const check = typeof hasValue === 'boolean' ? hasValue : pagu;
	if (!check) return '-';
	return formatNumber(pagu);
};

const formatSelisih = (selisih: number, hasValue: boolean): string => {
	if (!hasValue) return '-';
	if (selisih === 0) return '0';
	const formatted = formatNumber(Math.abs(selisih));
	return selisih < 0 ? `(${formatted})` : formatted;
};

const buildHierarchyCode = (item: LapRkaBlSkpdItem): string => {
	if (item.group === 0) return '';
	if (item.group === 1) return '';
	if (item.group === 2) return item.kodeUrusan;
	if (item.group === 3) return `${item.kodeUrusan}.${item.kodeBidur}`;
	if (item.group === 4) return `${item.kodeUrusan}.${item.kodeBidur}.${item.kodeProgram}`;
	if (item.group === 5)
		return `${item.kodeUrusan}.${item.kodeBidur}.${item.kodeProgram}.${item.kodeGiat}`;
	if (item.group === 6)
		return `${item.kodeUrusan}.${item.kodeBidur}.${item.kodeProgram}.${item.kodeGiat}.${item.kodeSubGiat}`;
	return '';
};

const getIndentationClass = (group: number, settings: ReportSettings) => {
	const isFontArial = settings.fontFamily?.toLocaleLowerCase().includes('arial');
	const fontSemibold = isFontArial ? 'font-bold' : 'font-semibold';

	switch (group) {
		case 0:
		case 1:
		case 2:
		case 3:
			return 'font-bold';
		case 4:
		case 5:
			return fontSemibold;
		case 6:
			return 'normal';
		default:
			return '';
	}
};

const BlSkpdTableRow = ({
	row,
	isPerubahan,
	settings
}: {
	row: LapRkaBlSkpdItem;
	isPerubahan: boolean;
	settings: ReportSettings;
}) => {
	const indentClass = getIndentationClass(row.group, settings);
	const textClass = 'align-middle';

	const isLeaf = row.group === 6;
	const code = buildHierarchyCode(row);

	return (
		<tr className={cn(indentClass, 'break-inside-avoid')}>
			{code && <td className={cn(textClass, 'text-left')}>{code}</td>}
			<td className={cn(textClass, 'text-left')} colSpan={code ? 1 : 2}>
				{row.uraian}
			</td>
			<td className={cn(textClass, 'text-left')}>{isLeaf ? row.sumberDana : ''}</td>
			<td className={cn(textClass, 'text-left')}>{isLeaf ? row.lokasi : ''}</td>
			<td className={cn(textClass, 'text-right')}>{formatPagu(row.paguNLalu)}</td>

			{isPerubahan ? (
				<>
					{/* Sebelum */}
					<td className={cn(textClass, 'text-right')}>{formatPagu(row.paguOperasiSebelum)}</td>
					<td className={cn(textClass, 'text-right')}>{formatPagu(row.paguModalSebelum)}</td>
					<td className={cn(textClass, 'text-right')}>{formatPagu(row.paguBttSebelum)}</td>
					<td className={cn(textClass, 'text-right')}>{formatPagu(row.paguTransferSebelum)}</td>
					<td className={cn(textClass, 'text-right')}>{formatPagu(row.paguJumlahSebelum)}</td>

					<td className={cn(textClass, 'text-right')}>{formatPagu(row.paguOperasiSesudah)}</td>
					<td className={cn(textClass, 'text-right')}>{formatPagu(row.paguModalSesudah)}</td>
					<td className={cn(textClass, 'text-right')}>{formatPagu(row.paguBttSesudah)}</td>
					<td className={cn(textClass, 'text-right')}>{formatPagu(row.paguTransferSesudah)}</td>
					<td className={cn(textClass, 'text-right')}>{formatPagu(row.paguJumlahSesudah)}</td>

					{/* Selisih */}
					<td className={cn(textClass, 'text-right')}>{formatSelisih(row.selisih, true)}</td>
				</>
			) : (
				<>
					<td className={cn(textClass, 'text-right')}>{formatPagu(row.paguOperasiSesudah)}</td>
					<td className={cn(textClass, 'text-right')}>{formatPagu(row.paguModalSesudah)}</td>
					<td className={cn(textClass, 'text-right')}>{formatPagu(row.paguBttSesudah)}</td>
					<td className={cn(textClass, 'text-right')}>{formatPagu(row.paguTransferSesudah)}</td>
					<td className={cn(textClass, 'text-right')}>{formatPagu(row.paguJumlahSesudah)}</td>
				</>
			)}

			<td className={cn(textClass, 'text-right')}>{formatPagu(row.paguNDepan)}</td>
		</tr>
	);
};

export const BlSkpdView = ({ data, isJadwalPerubahan }: BlSkpdViewProps) => {
	const { belanjaList, rkaSkpd, anggotaTapd, rkaJadwal } = data;
	const { settings } = useReportSettings();
	const isPerubahan = settings.showAs === 'perubahan';

	const tahunSebelum = rkaJadwal.tahun - 1;
	const tahunSesudah = rkaJadwal.tahun + 1;

	return (
		<div className='print-container rounded-md border shadow-sm md:p-8 print:border-none print:shadow-none'>
			<div className='space-y-4'>
				<FormulirHeader
					docTitle='REKAPITULASI BELANJA'
					isJadwalPerubahan={isJadwalPerubahan}
					tahun={rkaJadwal.tahun}
				/>

				{/* 2. SKPD Info Table */}
				<table className='w-full text-left'>
					<tbody>
						<tr>
							<td className='w-48 font-semibold'>Organisasi</td>
							<td className='w-4 text-center'>:</td>
							<td>
								{rkaSkpd.kodeSkpd ? `${rkaSkpd.kodeSkpd} - ` : ''}
								{rkaSkpd.namaSkpd || data.namaDaerah || settings.namaDaerah}
							</td>
						</tr>
					</tbody>
				</table>

				{/* 3. Main Rekap Table */}
				<table className='table-print border-collapse text-left'>
					<thead className='text-center font-bold'>
						{isPerubahan ? (
							<>
								<tr>
									<th rowSpan={4}>Kode</th>
									<th className='min-w-48' rowSpan={4}>
										Uraian
									</th>
									<th rowSpan={4}>Sumber Dana</th>
									<th rowSpan={4}>Lokasi</th>
									<th colSpan={13}>Jumlah</th>
								</tr>
								<tr>
									<th rowSpan={3}>Tahun {tahunSebelum}</th>
									<th colSpan={11}>Tahun {rkaJadwal.tahun}</th>
									<th rowSpan={3}>Tahun {tahunSesudah}</th>
								</tr>
								<tr>
									<th colSpan={5}>Sebelum</th>
									<th colSpan={5}>Sesudah</th>
									<th rowSpan={2}>
										Bertambah
										<br />
										(Berkurang)
									</th>
								</tr>
								<tr>
									<th>Belanja Operasi</th>
									<th>Belanja Modal</th>
									<th>Belanja Tidak Terduga</th>
									<th>Belanja Transfer</th>
									<th>Jumlah</th>
									<th>Belanja Operasi</th>
									<th>Belanja Modal</th>
									<th>Belanja Tidak Terduga</th>
									<th>Belanja Transfer</th>
									<th>Jumlah</th>
								</tr>
							</>
						) : (
							<>
								<tr>
									<th rowSpan={3}>Kode</th>
									<th className='min-w-48 align-middle' rowSpan={3}>
										Uraian
									</th>
									<th rowSpan={3}>Sumber Dana</th>
									<th rowSpan={3}>Lokasi</th>
									<th colSpan={7}>Jumlah</th>
								</tr>
								<tr>
									<th rowSpan={2}>Tahun {tahunSebelum}</th>
									<th colSpan={5}>Tahun {rkaJadwal.tahun}</th>
									<th rowSpan={2}>Tahun {tahunSesudah}</th>
								</tr>
								<tr>
									<th>Operasi</th>
									<th>Modal</th>
									<th>BTT</th>
									<th>Transfer</th>
									<th>Jumlah</th>
								</tr>
							</>
						)}
					</thead>
					<tbody>
						{belanjaList.length === 0 ? (
							<tr>
								<td className='text-center' colSpan={isPerubahan ? 17 : 11}>
									Tidak ada data rekap belanja
								</td>
							</tr>
						) : (
							belanjaList.map((row) => (
								<BlSkpdTableRow isPerubahan={isPerubahan} key={row.id} row={row} settings={settings} />
							))
						)}
					</tbody>
				</table>

				{/* 4. Footer Ttd */}
				<FooterTtd kepalaSkpd={data.kepalaSkpd} rkaSkpd={rkaSkpd} />

				<TapdTable tapd={anggotaTapd} />
			</div>
		</div>
	);
};
