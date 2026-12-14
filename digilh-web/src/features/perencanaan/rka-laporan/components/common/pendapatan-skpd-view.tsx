import { cn } from '@/shared/utils/css';
import { useReportSettings } from '../../hooks';
import type { LapRkaPendapatan, LapRkaPendapatanRinciItem, ReportSettings } from '../../types';
import { formatNumber } from '../../utils';
import { FooterTtd } from './footer-ttd';
import { FormulirHeader } from './formulir-header';
import { TapdTable } from './tapd-table';

type PendapatanSkpdViewProps = { data: LapRkaPendapatan; isJadwalPerubahan: boolean };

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

const PendapatanRinciTableRow = ({
	row,
	isPerubahan,
	settings
}: {
	row: LapRkaPendapatanRinciItem;
	isPerubahan: boolean;
	settings: ReportSettings;
}) => {
	const isDeleted = row.isDeleted;
	const indentClass = getIndentationClass(row.group, settings);
	const textClass = cn('**:p-0!', isDeleted && 'bg-destructive/30 print:hidden');

	const isSummary = row.group === 10;
	const isHeaderGroup = (row.group >= 1 && row.group <= 8) || isSummary;

	let displayUraian: React.ReactNode = row.uraian;
	if (row.group === 7) {
		displayUraian = (
			<div className='flex gap-1'>
				<div>[#]</div>
				<div className='grow'>{row.uraian}</div>
			</div>
		);
	} else if (row.group === 8) {
		displayUraian = (
			<div className='flex gap-1'>
				<div>[-]</div>
				<div className='grow'>{row.uraian}</div>
			</div>
		);
	} else if (row.group === 9) {
		displayUraian = <div className='flex'>{row.uraian}</div>;
	}

	return (
		<tr className={cn(indentClass)}>
			{!isSummary && <td className={cn(textClass, 'text-left')}>{row.group <= 6 ? row.kode : ''}</td>}
			<td className={cn(textClass, 'text-left')} colSpan={isSummary ? 5 : isHeaderGroup ? 4 : 1}>
				{displayUraian}
			</td>

			{isPerubahan && (
				<>
					{!isHeaderGroup && (
						<>
							<td className={cn(textClass, 'text-center')}>{row.koefisienMurni}</td>
							<td className={cn(textClass, 'text-center')}>{row.satuanMurni || '-'}</td>
							<td className={cn(textClass, 'text-right')}>
								{formatPagu(row.nilaiMurni, !!row.totalHargaMurni)}
							</td>
						</>
					)}
					<td className={cn(textClass, 'text-right')}>{formatPagu(row.totalHargaMurni, !isDeleted)}</td>
					{isHeaderGroup && <td className={cn(textClass)} colSpan={3} />}
				</>
			)}

			{!isHeaderGroup && (
				<>
					<td className={cn(textClass, 'text-center')}>{row.koefisien}</td>
					<td className={cn(textClass, 'text-center')}>{row.satuan || '-'}</td>
					<td className={cn(textClass, 'text-right')}>{formatPagu(row.nilai, !!row.totalHarga)}</td>
				</>
			)}
			<td className={cn(textClass, 'text-right')}>{formatPagu(row.totalHarga, !isDeleted)}</td>

			{isPerubahan && (
				<td className={cn(textClass, 'text-right')}>{formatSelisih(row.selisih, !isDeleted)}</td>
			)}
		</tr>
	);
};

export const PendapatanSkpdView = ({ data, isJadwalPerubahan }: PendapatanSkpdViewProps) => {
	const { rincian, rkaSkpd, anggotaTapd, rkaJadwal } = data;
	const { settings } = useReportSettings();
	const isPerubahan = settings.showAs === 'perubahan';

	return (
		<div className='print-container card'>
			<div className='page-item space-y-4'>
				<FormulirHeader
					docTitle='PENDAPATAN'
					isJadwalPerubahan={isJadwalPerubahan}
					tahun={rkaJadwal.tahun}
				/>

				{/* 2. SKPD Info Table */}
				<table className='w-full border text-left font-normal'>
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

				{/* 3. Main Rincian Table */}
				<table className='table-print border-collapse'>
					<thead>
						{isPerubahan ? (
							<>
								<tr className='text-center font-bold'>
									<th className='w-48' rowSpan={3}>
										Kode Rekening
									</th>
									<th className='min-w-56' rowSpan={3}>
										Uraian
									</th>
									<th colSpan={8}>Rincian Perhitungan</th>
									<th className='w-36' rowSpan={3}>
										Bertambah
										<br />
										(Berkurang)
									</th>
								</tr>
								<tr className='text-center font-bold'>
									<th colSpan={4}>Sebelum</th>
									<th colSpan={4}>Sesudah</th>
								</tr>
								<tr className='text-center font-bold'>
									<th>Volume</th>
									<th>Satuan</th>
									<th>Tarif / Harga</th>
									<th>Jumlah</th>
									<th>Volume</th>
									<th>Satuan</th>
									<th>Tarif / Harga</th>
									<th>Jumlah</th>
								</tr>
							</>
						) : (
							<>
								<tr className='text-center font-bold'>
									<th className='w-48' rowSpan={2}>
										Kode Rekening
									</th>
									<th className='min-w-56' rowSpan={2}>
										Uraian
									</th>
									<th colSpan={4}>Rincian Perhitungan</th>
								</tr>
								<tr className='text-center font-bold'>
									<th>Volume</th>
									<th>Satuan</th>
									<th>Tarif / Harga</th>
									<th>Jumlah</th>
								</tr>
							</>
						)}
					</thead>
					<tbody>
						{rincian.length === 0 ? (
							<tr>
								<td className='text-center' colSpan={isPerubahan ? 11 : 6}>
									Tidak ada data rincian pendapatan
								</td>
							</tr>
						) : (
							rincian.map((row) => (
								<PendapatanRinciTableRow
									isPerubahan={isPerubahan}
									key={row.id}
									row={row}
									settings={settings}
								/>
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
