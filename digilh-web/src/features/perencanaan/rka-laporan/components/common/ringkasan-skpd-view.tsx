import { cn } from '@/shared/utils/css';
import { useReportSettings } from '../../hooks';
import type { LapRkaRingkasanSkpd, LapRkaRingkasanSkpdItem, ReportSettings } from '../../types';
import { formatNumber } from '../../utils';
import { FooterTtd } from './footer-ttd';
import { FormulirHeader } from './formulir-header';
import { TapdTable } from './tapd-table';

type RingkasanSkpdViewProps = { data: LapRkaRingkasanSkpd; isJadwalPerubahan: boolean };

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

const getRowStyles = (group: number, settings: ReportSettings) => {
	const isFontArial = settings.fontFamily?.toLocaleLowerCase().includes('arial');
	const fontSemibold = isFontArial ? 'font-bold' : 'font-semibold';

	switch (group) {
		case 1:
			return 'font-bold';
		case 2:
			return fontSemibold;
		case 3:
			return 'normal';
		case 4:
		case 5:
		case 6:
		case 7:
			return 'font-bold bg-muted/40';
		default:
			return '';
	}
};

const RingkasanTableRow = ({
	row,
	isPerubahan,
	settings
}: {
	row: LapRkaRingkasanSkpdItem;
	isPerubahan: boolean;
	settings: ReportSettings;
}) => {
	const rowStyleClass = getRowStyles(row.group, settings);
	const code = row.group <= 3 ? row.kodeAkun : '';
	return (
		<tr className={cn(rowStyleClass, 'break-inside-avoid')}>
			<td className='text-left'>{code}</td>
			<td className='text-left'>{row.uraian}</td>

			{isPerubahan ? (
				<>
					<td className='text-right'>{formatPagu(row.jumlahSebelum)}</td>
					<td className='text-right'>{formatPagu(row.jumlahSesudah)}</td>
					<td className='text-right'>{formatSelisih(row.selisih, true)}</td>
				</>
			) : (
				<td className='text-right'>{formatPagu(row.jumlahSesudah)}</td>
			)}
		</tr>
	);
};

export const RingkasanSkpdView = ({ data, isJadwalPerubahan }: RingkasanSkpdViewProps) => {
	const { ringkasanList, rkaSkpd, anggotaTapd, rkaJadwal } = data;
	const { settings } = useReportSettings();
	const isPerubahan = settings.showAs === 'perubahan';

	return (
		<div className='print-container card'>
			<div className='page-item space-y-4'>
				{/* 1. Formulir Header */}
				<FormulirHeader
					docTitle='RINGKASAN'
					isJadwalPerubahan={isJadwalPerubahan}
					tahun={rkaJadwal.tahun}
				/>

				<table className='w-full text-left'>
					<tbody>
						<tr>
							<td className='font-semibold'>Organisasi</td>
							<td className='w-fit text-center'>:</td>
							<td className='w-full'>
								{rkaSkpd.kodeSkpd} - {rkaSkpd.namaSkpd}
							</td>
						</tr>
					</tbody>
				</table>

				<table className='table-print border-collapse'>
					<thead>
						{isPerubahan ? (
							<tr className='text-center font-bold'>
								<th className='w-48'>Kode Rekening</th>
								<th className='min-w-56'>Uraian</th>
								<th className='w-48'>Jumlah Sebelum</th>
								<th className='w-48'>Jumlah Sesudah</th>
								<th className='w-48'>
									Bertambah
									<br />
									(Berkurang)
								</th>
							</tr>
						) : (
							<tr className='text-center font-bold'>
								<th className='w-48'>Kode Rekening</th>
								<th className='min-w-56'>Uraian</th>
								<th className='w-56'>Jumlah</th>
							</tr>
						)}
					</thead>
					<tbody>
						{ringkasanList.length === 0 ? (
							<tr>
								<td className='text-center' colSpan={isPerubahan ? 5 : 3}>
									Tidak ada data ringkasan SKPD
								</td>
							</tr>
						) : (
							ringkasanList.map((row) => (
								<RingkasanTableRow isPerubahan={isPerubahan} key={row.id} row={row} settings={settings} />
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
