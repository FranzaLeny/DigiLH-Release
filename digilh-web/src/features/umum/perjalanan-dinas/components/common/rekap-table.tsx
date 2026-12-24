'use client';

import { ChevronDownIcon, ChevronRightIcon } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/shared/components/ui/shadcn/button';
import { formatDate, formatRange } from '@/shared/utils/date';
import { formatNip } from '@/shared/utils/nip';
import type { PerjalananDinasRekapItem } from '../../types';

type RekapPerjalananDinasTableProps = {
	items: PerjalananDinasRekapItem[];
	namaSkpd?: string;
	tahun: number;
	tanggalMulai?: string;
	tanggalAkhir?: string;
	namaPegawai?: string;
	statusLabel?: string;
};

const renderTanggalDuaBaris = (tanggalBerangkat: string, tanggalPulang: string) => (
	<div className='leading-tight'>
		<div>{formatDate(tanggalBerangkat, 'd MMM yyyy')}</div>
		{tanggalPulang && tanggalPulang !== tanggalBerangkat ? (
			<div className='text-muted-foreground print:text-black'>
				s/d {formatDate(tanggalPulang, 'd MMM yyyy')}
			</div>
		) : null}
	</div>
);

export const RekapPerjalananDinasTable = ({
	items,
	namaSkpd,
	tahun,
	tanggalMulai,
	tanggalAkhir,
	namaPegawai,
	statusLabel
}: RekapPerjalananDinasTableProps) => {
	const [expandedKeys, setExpandedKeys] = useState<Record<string, boolean>>({});

	const allKeys = items.map((item) => item.id);
	const isAllExpanded = allKeys.length > 0 && allKeys.every((key) => Boolean(expandedKeys[key]));

	const toggleRow = (key: string) => {
		setExpandedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
	};

	const toggleAll = () => {
		if (isAllExpanded) {
			setExpandedKeys({});
			return;
		}
		const next: Record<string, boolean> = {};
		for (const key of allKeys) {
			next[key] = true;
		}
		setExpandedKeys(next);
	};

	const totalPerjalanan = items.reduce((sum, item) => sum + item.totalPerjalanan, 0);
	const totalHari = items.reduce((sum, item) => sum + item.totalHari, 0);

	return (
		<>
			<div className='print-header py-4 text-center print:pt-0 print:pb-3'>
				<h2 className='text-center text-lg font-bold tracking-wide uppercase md:text-xl print:text-base'>
					Rekapitulasi Perjalanan Dinas
				</h2>
				{namaSkpd && (
					<p className='mt-1 text-center text-sm font-medium print:text-xs'>SKPD: {namaSkpd}</p>
				)}
				<p className='text-muted-foreground mt-0.5 text-center text-sm print:text-xs print:text-black'>
					Tahun Anggaran: {tahun}
					{tanggalMulai && tanggalAkhir
						? ` | Periode: ${formatRange({ startDate: tanggalMulai, endDate: tanggalAkhir })}`
						: ''}
					{namaPegawai ? ` | Pegawai: ${namaPegawai}` : ''}
					{statusLabel ? ` | Status: ${statusLabel}` : ''}
				</p>
			</div>

			{items.length > 0 && (
				<div className='mb-3 flex justify-end print:hidden'>
					<Button onClick={toggleAll} size='sm' type='button' variant='outline'>
						{isAllExpanded ? 'Tutup Semua Detail' : 'Buka Semua Detail'}
					</Button>
				</div>
			)}

			<div className='space-y-3 text-xs leading-snug print:p-px print:text-[11px]'>
				{items.length === 0 ? (
					<div className='text-muted-foreground rounded border p-8 text-center text-sm print:border-black print:text-black'>
						Tidak ada data perjalanan dinas yang ditemukan.
					</div>
				) : (
					<>
						{items.map((item, idx) => {
							const rowKey = item.id;
							const isExpanded = Boolean(expandedKeys[rowKey]);
							return (
								<div className='space-y-1' key={rowKey}>
									<button
										className='bg-muted/60 hover:bg-muted flex w-full cursor-pointer break-after-avoid items-center justify-between border px-3 py-2 text-left font-semibold transition-colors print:cursor-default print:border-black print:bg-gray-100 print:px-2 print:py-1'
										onClick={() => toggleRow(rowKey)}
										type='button'
									>
										<div className='flex items-center gap-2'>
											<span className='print:hidden'>
												{isExpanded ? (
													<ChevronDownIcon className='size-4' />
												) : (
													<ChevronRightIcon className='size-4' />
												)}
											</span>
											<span>
												{idx + 1}. {item.nama}
												{item.nip ? ` ${formatNip(item.nip, 'NIP')}` : ''} — {item.jabatan}
												{item.pangkatGol ? ` | ${item.pangkatGol}` : ''}
											</span>
										</div>
										<div className='shrink-0 pl-2 whitespace-nowrap'>
											{item.totalPerjalanan} Perjalanan | {item.totalHari} Hari
										</div>
									</button>

									<div className={isExpanded ? 'block' : 'hidden print:block'}>
										<table className='max-w-full min-w-full table-auto border-collapse border text-xs print:border-black print:text-[10px]'>
											<thead>
												<tr className='bg-muted/40 print:bg-gray-50'>
													<th className='border px-2 py-1.5 text-left font-bold print:border-black print:px-1.5 print:py-1'>
														Nomor ST
													</th>
													<th className='border px-2 py-1.5 text-left font-bold print:border-black print:px-1.5 print:py-1'>
														Nomor SPD
													</th>
													<th className='border px-2 py-1.5 text-center font-bold print:border-black print:px-1.5 print:py-1'>
														Tanggal
													</th>
													<th className='border px-2 py-1.5 text-left font-bold print:border-black print:px-1.5 print:py-1'>
														Tujuan
													</th>
													<th className='border px-2 py-1.5 text-left font-bold print:border-black print:px-1.5 print:py-1'>
														Maksud Perjalanan Dinas
													</th>
													<th className='border px-1.5 py-1.5 text-center font-bold print:border-black print:px-1 print:py-1'>
														Hari
													</th>
													<th className='border px-2 py-1.5 text-left font-bold print:border-black print:px-1.5 print:py-1'>
														Kode Rekening
													</th>
												</tr>
											</thead>
											<tbody>
												{item.perjalanan.map((p) => (
													<tr className='break-inside-avoid' key={`${rowKey}-${p.id}`}>
														<td className='max-w-40 border px-2 py-1.5 break-all print:border-black print:px-1.5 print:py-1'>
															{p.nomorSt || '-'}
														</td>
														<td className='max-w-40 border px-2 py-1.5 break-all print:border-black print:px-1.5 print:py-1'>
															{p.nomorSpd || '-'}
														</td>
														<td className='border px-2 py-1.5 text-center whitespace-nowrap print:border-black print:px-1.5 print:py-1'>
															{renderTanggalDuaBaris(p.tanggalBerangkat, p.tanggalPulang)}
														</td>
														<td className='border px-2 py-1.5 wrap-break-word print:border-black print:px-1.5 print:py-1'>
															{p.tempatTujuan}
														</td>
														<td className='border px-2 py-1.5 wrap-break-word print:border-black print:px-1.5 print:py-1'>
															{p.maksudPd}
														</td>
														<td className='border px-1.5 py-1.5 text-center print:border-black print:px-1 print:py-1'>
															{p.jumlahHari}
														</td>
														<td className='border px-2 py-1.5 break-all print:border-black print:px-1.5 print:py-1'>
															{p.kodeRekening || '-'}
														</td>
													</tr>
												))}
											</tbody>
										</table>
									</div>
								</div>
							);
						})}

						<div className='bg-muted/60 flex break-inside-avoid items-center justify-between border px-3 py-2 font-bold print:border-black print:bg-gray-100 print:px-2 print:py-1.5'>
							<div>Total Keseluruhan ({items.length} Pegawai)</div>
							<div>
								{totalPerjalanan} Perjalanan | {totalHari} Hari
							</div>
						</div>
					</>
				)}
			</div>
		</>
	);
};
