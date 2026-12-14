'use client';

import { useMemo } from 'react';

import { useReportSettingsContext } from '@/features/umum/presensi/providers/report-settings-provider';
import { getHariLiburMapped, getJadwalKerjaListShared } from '@/features/umum/presensi/service';
import type { PresensiReportBulanan } from '../../../types';

type ReportBulananLegendTableProps = { data: PresensiReportBulanan };

export const ReportBulananLegendTable = ({ data }: ReportBulananLegendTableProps) => {
	const { settings } = useReportSettingsContext();

	const cellStyle = {
		paddingTop: `${settings.paddingVertical}px`,
		paddingBottom: `${settings.paddingVertical}px`,
		paddingLeft: `${settings.paddingHorizontal}px`,
		paddingRight: `${settings.paddingHorizontal}px`
	};

	const hariLibur = useMemo(() => {
		return data?.pengaturan?.hariLibur?.filter((d) => d.tipe !== 'libur_jadwal') || [];
	}, [data?.pengaturan?.hariLibur]);

	const hariLiburMapped = useMemo(() => {
		return getHariLiburMapped(hariLibur);
	}, [hariLibur]);

	const scheduleStrings = useMemo(() => {
		return getJadwalKerjaListShared({
			pengaturan: data?.pengaturan,
			bulan: data?.bulan,
			tahun: data?.tahun
		});
	}, [data?.pengaturan, data?.bulan, data?.tahun]);

	return (
		<div className='my-2 print:break-inside-avoid'>
			<div className='mb-2 text-sm font-bold'>Keterangan:</div>
			<table className='w-full border-collapse border-none text-left select-none'>
				<tbody>
					<tr className='align-middle'>
						<td
							className='max-w-3 px-0 font-bold'
							style={{
								paddingTop: `${settings.paddingVertical}px`,
								paddingBottom: `${settings.paddingVertical}px`
							}}
						>
							A.
						</td>
						<td className='max-w-28 font-bold whitespace-nowrap' style={cellStyle}>
							Simbol Kehadiran
						</td>
						<td
							className='max-w-0 text-center font-bold'
							style={{
								paddingTop: `${settings.paddingVertical}px`,
								paddingBottom: `${settings.paddingVertical}px`
							}}
						>
							:
						</td>
						<td className='w-full' colSpan={4} style={cellStyle}>
							<div className='flex flex-wrap items-center gap-4 font-semibold'>
								<span className='flex items-center gap-1.5'>
									<span className='bg-muted/10 flex aspect-square size-5 items-center justify-center border border-slate-300 text-center text-[10px] font-bold'>
										H
									</span>
									<span>Hadir</span>
								</span>
								<span className='flex items-center gap-1.5'>
									<span className='bg-muted/10 flex aspect-square size-5 items-center justify-center border border-slate-300 text-center text-[10px] font-bold'>
										C
									</span>
									<span>Cuti</span>
								</span>
								<span className='flex items-center gap-1.5'>
									<span className='bg-muted/10 flex aspect-square size-5 items-center justify-center border border-slate-300 text-center text-[10px] font-bold'>
										S
									</span>
									<span>Sakit</span>
								</span>
								<span className='flex items-center gap-1.5'>
									<span className='bg-muted/10 flex aspect-square size-5 items-center justify-center border border-slate-300 text-center text-[10px] font-bold'>
										T
									</span>
									<span>Tugas Dinas</span>
								</span>
								<span className='flex items-center gap-1.5'>
									<span className='flex aspect-square h-5 items-center justify-center border border-red-300 bg-red-100 px-1 text-center text-[10px] font-bold text-red-700'>
										TB
									</span>
									<span>Tanpa Berita</span>
								</span>
							</div>
						</td>
					</tr>

					{/* Row B: Jadwal Kerja */}
					{scheduleStrings.length === 0 ? (
						<tr className='align-top'>
							<td
								className='px-0 font-bold'
								style={{
									paddingTop: `${settings.paddingVertical}px`,
									paddingBottom: `${settings.paddingVertical}px`
								}}
							>
								B.
							</td>
							<td className='font-bold' style={cellStyle}>
								Jadwal Kerja
							</td>
							<td className='text-center font-bold' style={cellStyle}>
								:
							</td>
							<td colSpan={4} style={cellStyle}>
								-
							</td>
						</tr>
					) : (
						scheduleStrings.map((str, idx) => (
							<tr className='align-top' key={`jadwal-${idx}`}>
								<td
									className='px-0 font-bold'
									style={{
										paddingTop: `${settings.paddingVertical}px`,
										paddingBottom: `${settings.paddingVertical}px`
									}}
								>
									{idx === 0 ? 'B.' : ''}
								</td>
								<td className='font-bold' style={cellStyle}>
									{idx === 0 ? 'Jadwal Kerja' : ''}
								</td>
								<td className='text-center font-bold' style={cellStyle}>
									{idx === 0 ? ':' : ''}
								</td>
								<td
									style={{
										paddingTop: `${settings.paddingVertical}px`,
										paddingBottom: `${settings.paddingVertical}px`
									}}
								>
									{idx + 1}.
								</td>
								<td colSpan={3} style={cellStyle}>
									{str}
								</td>
							</tr>
						))
					)}

					{/* Row C: Hari Libur (Conditional) */}
					{hariLiburMapped.length > 0 &&
						hariLiburMapped.map((hl, idx) => (
							<tr className='align-top' key={`libur-${idx}`}>
								<td
									className='px-0 font-bold'
									style={{
										paddingTop: `${settings.paddingVertical}px`,
										paddingBottom: `${settings.paddingVertical}px`
									}}
								>
									{idx === 0 ? 'C.' : ''}
								</td>
								<td className='font-bold' style={cellStyle}>
									{idx === 0 ? 'Hari Libur' : ''}
								</td>
								<td className='text-center font-bold' style={cellStyle}>
									{idx === 0 ? ':' : ''}
								</td>
								<td
									style={{
										paddingTop: `${settings.paddingVertical}px`,
										paddingBottom: `${settings.paddingVertical}px`
									}}
								>
									{idx + 1}.
								</td>
								<td colSpan={3} style={cellStyle}>
									<span className='font-semibold'>{hl.dateFormatted}</span>
									<span> - {hl.keterangan} </span>
									<span className='capitalize'>
										({hl.tipe === 'libur_nasional' ? 'Libur Nasional' : 'Cuti Bersama'})
									</span>
								</td>
							</tr>
						))}
				</tbody>
			</table>
		</div>
	);
};
