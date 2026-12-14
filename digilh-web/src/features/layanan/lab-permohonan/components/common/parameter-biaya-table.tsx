'use client';

import { CalculatorIcon, PlusIcon, Trash2Icon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { type Control, type UseFormSetValue, useFieldArray, useWatch } from 'react-hook-form';

import { Button } from '@/shared/components/ui/shadcn/button';
import { formatCurrency } from '@/shared/utils/number';
import type { InputCreateSchema, InputParameterItemSchema } from '../../schema';
import { ParameterPermohonanModal } from '../form/parameter-modal';

type ParameterBiayaTableProps = {
	control: Control<InputCreateSchema>;
	setValue: UseFormSetValue<InputCreateSchema>;
	disabled?: boolean;
	errorMessage?: string;
};

export const ParameterBiayaTable = ({
	control,
	disabled = false,
	errorMessage
}: ParameterBiayaTableProps) => {
	const { fields, append, remove } = useFieldArray({ control, name: 'parameter' });
	const [isModalOpen, setIsModalOpen] = useState(false);

	const watchedParameters = useWatch({ control, name: 'parameter' }) || [];
	const watchedJenis = useWatch({ control, name: 'jenis' });

	const totalBiaya = useMemo(() => {
		return watchedParameters.reduce((acc, item) => acc + (Number(item?.biaya) || 0), 0);
	}, [watchedParameters]);

	const handleAdd = (item: InputParameterItemSchema) => {
		append(item);
	};

	return (
		<div className='bg-card space-y-4 rounded-lg border p-4'>
			<div className='flex flex-wrap items-center justify-between gap-2'>
				<div className='flex items-center gap-2'>
					<CalculatorIcon className='text-primary size-4' />
					<div>
						<h3 className='text-sm font-semibold'>
							Rincian Parameter Uji, Metode Analisis & Biaya Retribusi
						</h3>
						<p className='text-muted-foreground text-xs'>
							Pilih parameter dan metode analisis. Tarif retribusi dihitung otomatis dari rincian biaya
							metode.
						</p>
					</div>
				</div>
				{!disabled && (
					<Button onClick={() => setIsModalOpen(true)} size='sm' type='button'>
						<PlusIcon className='mr-1.5 size-4' />
						Tambah Parameter Uji
					</Button>
				)}
			</div>

			{errorMessage && (
				<div className='bg-destructive/10 text-destructive rounded-md px-3 py-2 text-xs'>
					{errorMessage}
				</div>
			)}

			{fields.length === 0 ? (
				<div className='text-muted-foreground rounded-md border border-dashed p-6 text-center text-sm'>
					Belum ada parameter uji yang dipilih. Klik <strong>Tambah Parameter Uji</strong> untuk memilih
					parameter pengujian dan metode analisis.
				</div>
			) : (
				<div className='overflow-x-auto rounded-md border'>
					<table className='w-full text-left text-xs'>
						<thead className='bg-muted/50 text-muted-foreground border-b uppercase'>
							<tr>
								<th className='w-10 px-3 py-2.5 text-center'>No</th>
								<th className='min-w-48 px-3 py-2.5'>Parameter Uji</th>
								<th className='w-24 px-3 py-2.5 text-center'>Satuan</th>
								<th className='min-w-56 px-3 py-2.5'>Metode Analisis</th>
								<th className='w-36 px-3 py-2.5 text-right'>Tarif Retribusi</th>
								{!disabled && <th className='w-14 px-3 py-2.5 text-center'>Aksi</th>}
							</tr>
						</thead>
						<tbody className='divide-y'>
							{fields.map((field, index) => {
								const currentParam = watchedParameters[index];
								const biayaRow = Number(currentParam?.biaya) || 0;

								return (
									<tr className='hover:bg-muted/20' key={field.id}>
										<td className='px-3 py-3 text-center font-mono text-xs'>{index + 1}</td>
										<td className='px-3 py-3'>
											<span className='text-foreground font-semibold'>{currentParam?.namaParameter}</span>
										</td>
										<td className='text-muted-foreground px-3 py-3 text-center font-medium'>
											{currentParam?.satuan || '-'}
										</td>
										<td className='px-3 py-3'>
											<div className='text-foreground font-medium'>{currentParam?.metode}</div>
											{currentParam?.dasarHukumBiaya && (
												<div className='text-muted-foreground text-[10px]'>
													Dasar Hukum: {currentParam.dasarHukumBiaya}
												</div>
											)}
										</td>
										<td className='px-3 py-3 text-right font-mono text-xs font-semibold'>
											{formatCurrency(biayaRow)}
										</td>
										{!disabled && (
											<td className='px-3 py-2.5 text-center'>
												<Button
													onClick={() => remove(index)}
													size='icon-xs'
													title='Hapus Parameter'
													type='button'
													variant='ghost'
												>
													<Trash2Icon className='text-destructive size-3.5' />
												</Button>
											</td>
										)}
									</tr>
								);
							})}
						</tbody>
					</table>
				</div>
			)}

			<div className='bg-muted/40 flex flex-col items-end justify-between gap-2 rounded-md p-3 sm:flex-row sm:items-center'>
				<div className='text-muted-foreground text-xs'>
					Total <strong>{watchedParameters.length}</strong> parameter pengujian terpilih
					{watchedJenis === 'internal_dinas' && (
						<span className='ml-2 font-medium text-emerald-600'>(Internal Dinas)</span>
					)}
				</div>
				<div className='text-right'>
					<span className='text-muted-foreground mr-2 text-xs'>Total Estimasi Biaya Retribusi:</span>
					<span className='text-primary font-mono text-base font-bold'>
						{formatCurrency(totalBiaya)}
					</span>
				</div>
			</div>

			<ParameterPermohonanModal
				isOpen={isModalOpen}
				onAdd={handleAdd}
				onClose={() => setIsModalOpen(false)}
			/>
		</div>
	);
};
