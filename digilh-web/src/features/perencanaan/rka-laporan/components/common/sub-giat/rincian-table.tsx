import { cn } from '@/shared/utils/css';
import { useReportSettings } from '../../../hooks';
import type { LapRkaSubGiatRinciItem, ReportSettings } from '../../../types';
import { formatNumber } from '../../../utils';

type RincianTableProps = { rincian: LapRkaSubGiatRinciItem[]; isJadwalPerubahan: boolean };

const formatTax = (tax: number, hasValue: number): string => {
	if (!hasValue) return '-';
	if (!tax) return '0%';
	return `${tax}%`;
};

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

const getIndentationClass = (group: number, settings: ReportSettings) => {
	const isFontArial = settings.fontFamily?.toLocaleLowerCase().includes('arial');

	const fontSemibold = isFontArial ? 'font-bold' : 'font-semibold';
	const fontMedium = isFontArial ? 'font-bold' : 'font-medium';
	switch (group) {
		case 1:
		case 2:
			return 'font-bold';
		case 3:
		case 4:
		case 5:
		case 6:
			return fontSemibold;
		case 7:
		case 8:
			return fontMedium;
		case 9:
			return 'normal';
		case 10:
			return 'font-bold';
		default:
			return '';
	}
};

type RincianTableRowProps = {
	row: LapRkaSubGiatRinciItem;
	isPerubahan: boolean;
	isJadwalPerubahan: boolean;
	settings: ReportSettings;
};

const RincianTableRow = ({
	row,
	isPerubahan,
	isJadwalPerubahan,
	settings
}: RincianTableRowProps) => {
	const isDeleted = row.isDeleted;
	const indentClass = getIndentationClass(row.group, settings);
	const textClass = cn('align-middle', isDeleted && 'bg-destructive/30 print:hidden');

	const aktif = {
		koefisien: row.koefisien,
		hargaSatuan: row.hargaSatuan,
		satuan: row.satuan,
		pajak: row.pajak,
		totalHarga: row.totalHarga
	};
	let murni = {
		koefisien: row.koefisienMurni,
		hargaSatuan: row.hargaSatuanMurni,
		satuan: row.satuanMurni,
		pajak: row.pajakMurni,
		totalHarga: row.totalHargaMurni
	};

	if (!isJadwalPerubahan && isPerubahan) {
		murni = aktif;
	}

	const selisihVal = formatSelisih(aktif.totalHarga - murni.totalHarga, !isDeleted);

	const isSummary = row.group === 10;
	const isHeaderGroup = (row.group >= 1 && row.group <= 8) || isSummary;

	let displayUraian: React.ReactNode = row.uraian;
	if (row.group === 7) {
		displayUraian = (
			<div className='flex justify-start gap-x-1 p-0! *:p-0!'>
				<div className='flex-none'>[#]</div>
				<div className='grow'>{row.uraian}</div>
			</div>
		);
	} else if (row.group === 8) {
		displayUraian = (
			<div className='flex justify-start gap-x-1 p-0! *:p-0!'>
				<div className='flex-none'>[-]</div>
				<div className='grow'>{row.uraian}</div>
			</div>
		);
	}
	const keterangan = row.isSipdDanaMismatch ? (
		<div className='text-xs print:hidden'>Sumber Dana SIPD Tidak sesuai</div>
	) : (
		''
	);
	return (
		<tr
			className={cn(
				indentClass,
				row.isSipdDanaMismatch && 'bg-destructive/10 print:bg-transparent',
				'**:border-t-0! print:break-inside-avoid!'
			)}
		>
			{!isSummary && (
				<td className={cn(textClass, 'text-left')}>{row.group <= 6 ? row.kode : keterangan}</td>
			)}
			<td className={cn(textClass, 'text-left')} colSpan={isSummary ? 6 : isHeaderGroup ? 5 : 1}>
				<div className='p-0!'>{displayUraian}</div>
				{row.group === 7 && row.namaDana && (
					<div className='ml-5 p-0! font-normal'>Sumber Dana: {row.namaDana}</div>
				)}
				{row.spek && <div className='p-0!'>Spesifikasi: {row.spek}</div>}
			</td>
			{isPerubahan && (
				<>
					{!isHeaderGroup && (
						<>
							<td className={cn(textClass, 'text-center')}>{murni.koefisien}</td>
							<td className={cn(textClass, 'text-right')}>
								{formatPagu(murni.hargaSatuan, !!murni.totalHarga)}
							</td>
							<td className={cn(textClass, 'text-center')}>{murni.satuan}</td>
							<td className={cn(textClass, 'text-center')}>{formatTax(murni.pajak, murni.totalHarga)}</td>
						</>
					)}
					<td className={cn(textClass, 'text-right')}>{formatPagu(murni.totalHarga, !isDeleted)}</td>
					{isHeaderGroup && <td className={cn(textClass)} colSpan={4} />}
				</>
			)}
			{!isHeaderGroup && (
				<>
					<td className={cn(textClass, 'text-center')}>{aktif.koefisien}</td>
					<td className={cn(textClass, 'text-right')}>
						{formatPagu(aktif.hargaSatuan, !!aktif.totalHarga)}
					</td>
					<td className={cn(textClass, 'text-center')}>{aktif.satuan}</td>
					<td className={cn(textClass, 'text-center')}>{formatTax(aktif.pajak, aktif.totalHarga)}</td>
				</>
			)}
			<td className={cn(textClass, 'text-right')}>{formatPagu(aktif.totalHarga, !isDeleted)}</td>
			{isPerubahan && <td className={cn(textClass, 'text-right')}>{selisihVal}</td>}
		</tr>
	);
};

export const RincianTable = ({ rincian, isJadwalPerubahan }: RincianTableProps) => {
	const { settings } = useReportSettings();
	const isPerubahan = settings.showAs === 'perubahan';

	return (
		<table className='table-print border-collapse'>
			<thead className='table-header-group'>
				{isPerubahan ? (
					<>
						<tr className='text-center font-bold'>
							<th rowSpan={3}>Kode Rekening</th>
							<th className='min-w-56' rowSpan={3}>
								Uraian
							</th>
							<th colSpan={10}>Rincian Perhitungan</th>
							<th rowSpan={3}>
								Bertambah
								<br />
								(Berkurang)
							</th>
						</tr>
						<tr className='text-center font-bold'>
							<th colSpan={5}>Sebelum</th>
							<th colSpan={5}>Sesudah</th>
						</tr>
						<tr className='text-center font-bold'>
							<th>Koefisien</th>
							<th>Harga</th>
							<th>Satuan</th>
							<th>PPN</th>
							<th>Jumlah</th>
							<th>Koefisien</th>
							<th>Harga</th>
							<th>Satuan</th>
							<th>PPN</th>
							<th>Jumlah</th>
						</tr>
					</>
				) : (
					<>
						<tr className='text-center font-bold'>
							<th rowSpan={2}>Kode Rekening</th>
							<th className='min-w-56' rowSpan={2}>
								Uraian
							</th>
							<th colSpan={5}>Rincian Perhitungan</th>
						</tr>
						<tr className='text-center font-bold'>
							<th>Koefisien</th>
							<th>Harga</th>
							<th>Satuan</th>
							<th>PPN</th>
							<th>Jumlah</th>
						</tr>
					</>
				)}
			</thead>
			<tbody>
				{rincian.length === 0 ? (
					<tr>
						<td className='text-center' colSpan={isPerubahan ? 13 : 7}>
							Tidak ada data rincian belanja
						</td>
					</tr>
				) : (
					rincian.map((row) => (
						<RincianTableRow
							isJadwalPerubahan={isJadwalPerubahan}
							isPerubahan={isPerubahan}
							key={`${row.id}`}
							row={row}
							settings={settings}
						/>
					))
				)}
			</tbody>
		</table>
	);
};
