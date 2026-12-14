'use client';

import { useMemo } from 'react';
import { type Control, useWatch } from 'react-hook-form';

import { FormTextareaField } from '@/shared/components/field/textarea';
import { Badge } from '@/shared/components/ui/shadcn/badge';
import { TabsContent } from '@/shared/components/ui/tabs';
import type { InputCreateSchema } from '../../../schema';
import { calculateIndeksPencemaranPij } from '../../../service';
import { PijScoreCard } from '../../common/pij-score-card';

type TabEvaluasiProps = { control: Control<InputCreateSchema>; disabled?: boolean };

export const TabEvaluasi = ({ control, disabled = false }: TabEvaluasiProps) => {
	const watchedDetail = useWatch({ control, name: 'detail' });

	// Live Pij calculation (Kepmen LH 115/2003)
	const pijCalculation = useMemo(() => {
		const evalInputs = (watchedDetail || []).map((item) => ({
			hasil: item.hasil,
			bakuMutu: item.bakuMutu,
			jenisRumus: item.jenisRumus
		}));
		return calculateIndeksPencemaranPij(evalInputs);
	}, [watchedDetail]);

	return (
		<TabsContent className='card @container min-w-full space-y-4' value='evaluasi'>
			<div>
				<h4 className='text-foreground text-sm font-bold'>
					3. Evaluasi Indeks Pencemaran (Kepmen LH No. 115 Tahun 2003)
				</h4>
				<p className='text-muted-foreground text-xs'>
					Perhitungan Indeks Pencemaran (Pij) air dihitung secara otomatis berdasarkan hasil analisis
					laboratorium dan rasio konsentrasi terhadap standar baku mutu.
				</p>
			</div>

			{/* Tabel Rincian Evaluasi Baku Mutu */}
			<div className='overflow-x-auto rounded-lg border'>
				<table className='w-full text-xs'>
					<thead className='bg-muted text-muted-foreground border-b font-semibold'>
						<tr>
							<th className='w-10 p-2.5 text-center'>No</th>
							<th className='min-w-44 p-2.5 text-left'>Parameter & Metode</th>
							<th className='w-20 p-2.5 text-center'>Satuan</th>
							<th className='w-28 p-2.5 text-center'>Baku Mutu (Lij)</th>
							<th className='w-28 p-2.5 text-center'>Hasil Uji (Ci)</th>
							<th className='w-28 p-2.5 text-center'>Rasio (Ci/Lij)</th>
							<th className='w-28 p-2.5 text-center'>Status Mutu</th>
						</tr>
					</thead>
					<tbody className='divide-y'>
						{(watchedDetail || []).length === 0 ? (
							<tr>
								<td className='text-muted-foreground p-6 text-center' colSpan={7}>
									Belum ada parameter uji yang dimasukkan pada Langkah 2.
								</td>
							</tr>
						) : (
							(watchedDetail || []).map((row, idx) => {
								const ratioData = pijCalculation.evaluasiDetails[idx];
								const isObs = row?.jenisRumus === 'none';
								const isMemenuhi = ratioData?.evaluasiParameter === 'MEMENUHI';

								return (
									<tr className='hover:bg-muted/20' key={`${row.parameterId || 'row'}-${idx}`}>
										<td className='p-2 text-center font-mono'>{idx + 1}</td>
										<td className='p-2'>
											<div className='text-foreground font-semibold'>{row?.namaParameter}</div>
											<div className='text-muted-foreground text-[11px]'>{row?.metode}</div>
										</td>
										<td className='text-muted-foreground p-2 text-center font-medium'>{row?.satuan}</td>
										<td className='p-2 text-center font-mono font-medium'>
											{row?.bakuMutu || <span className='text-muted-foreground'>-</span>}
										</td>
										<td className='p-2 text-center font-mono font-semibold'>
											{row?.hasil || <span className='text-muted-foreground'>-</span>}
										</td>
										<td className='p-2 text-center font-mono font-semibold'>
											{isObs ? (
												<span className='text-muted-foreground text-[10px]'>-</span>
											) : (
												(ratioData?.rasioCiLijBaru ?? ratioData?.rasioCiLij ?? '-')
											)}
										</td>
										<td className='p-2 text-center'>
											{isObs ? (
												<Badge className='text-[10px]' variant='secondary'>
													Observasi
												</Badge>
											) : ratioData?.evaluasiParameter ? (
												<Badge className='text-[10px]' variant={isMemenuhi ? 'default' : 'destructive'}>
													{isMemenuhi ? 'Memenuhi' : 'Tercemar'}
												</Badge>
											) : (
												<span className='text-muted-foreground text-[10px]'>-</span>
											)}
										</td>
									</tr>
								);
							})
						)}
					</tbody>
				</table>
			</div>

			{/* Live Pij Scorecard */}
			<PijScoreCard
				memenuhiCount={
					pijCalculation.evaluasiDetails.filter((e) => e.evaluasiParameter === 'MEMENUHI').length
				}
				skorPij={pijCalculation.skorPij}
				statusMutu={pijCalculation.statusMutuPij}
				tidakMemenuhiCount={
					pijCalculation.evaluasiDetails.filter((e) => e.evaluasiParameter === 'TIDAK_MEMENUHI').length
				}
				totalParameters={(watchedDetail || []).length}
			/>

			{/* Catatan Lapangan & Kesimpulan */}
			<div className='card space-y-4'>
				<FormTextareaField
					className='min-w-full'
					control={control}
					disabled={disabled}
					fieldName='catatanLapangan'
					label='Catatan Lapangan / Kondisi Sampel (Opsional)'
					placeholder='Catatan kondisi fisik sampel, bau, warna, atau perlakuan khusus...'
					rows={2}
				/>

				<FormTextareaField
					className='min-w-full'
					control={control}
					disabled={disabled}
					fieldName='kesimpulan'
					label='Kesimpulan Evaluasi Kualitas Lingkungan'
					placeholder='Rangkuman pemenuhan mutu air terhadap standar baku mutu...'
					required
					rows={3}
				/>
			</div>
		</TabsContent>
	);
};
