'use client';

import { useState } from 'react';
import { type Control, useFieldArray, useFormState } from 'react-hook-form';

import { DasarTujuanModal } from '@/features/umum/perjalanan-dinas/components/form/modals';
import { SortableTable } from '@/features/umum/perjalanan-dinas/components/form/sortable';
import { FormTagsField } from '@/shared/components/field/tags';
import { FormTextField } from '@/shared/components/field/text';
import { FormTextareaField } from '@/shared/components/field/textarea';
import { Button } from '@/shared/components/ui/shadcn/button';
import { TableCell } from '@/shared/components/ui/shadcn/table';
import { TabsContent } from '@/shared/components/ui/shadcn/tabs';
import type { InputNotaDinasSchema, OutputNotaDinasSchema } from '../../../schema';

type TabSubstansiProps = { control: Control<InputNotaDinasSchema, unknown, OutputNotaDinasSchema> };

export const TabSubstansi = ({ control }: TabSubstansiProps) => {
	const { errors } = useFormState({ control });
	const [tujuanModalOpen, setTujuanModalOpen] = useState(false);
	const [editTujuanIdx, setEditTujuanIdx] = useState<number | null>(null);
	const [hasilModalOpen, setHasilModalOpen] = useState(false);
	const [editHasilIdx, setEditHasilIdx] = useState<number | null>(null);

	const tujuanArray = useFieldArray({ control, name: 'tujuanSurat' });
	const hasilArray = useFieldArray({ control, name: 'hasilDiharapkan' });

	return (
		<TabsContent className='card @container m-0 space-y-6' value='substansi'>
			<div className='form-content border-b pb-4'>
				<FormTextField
					className='w-full'
					control={control}
					fieldName='perihal'
					label='Perihal Nota Dinas'
					placeholder='Otomatis dari maksud perjalanan dinas bila dikosongkan'
				/>
				<FormTextField
					className='w-full'
					control={control}
					fieldName='isiRingkas'
					label='Isi Ringkas'
					placeholder='Otomatis dari maksud & tujuan bila dikosongkan'
				/>
				<FormTagsField
					className='w-full'
					control={control}
					fieldName='tembusan'
					label='Tembusan (Opsional)'
					placeholder='Ketik tembusan lalu tekan Enter'
				/>
				<FormTextareaField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					control={control}
					fieldName='latarBelakangKinerja'
					label='2a. Latar Belakang Kinerja & Visi Misi SKPD'
					required
				/>
				<FormTextareaField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					control={control}
					fieldName='latarBelakangMasalah'
					label='2b. Latar Belakang Masalah / Urgensi'
					required
				/>
			</div>

			<div className='space-y-3'>
				<div className='flex items-center justify-between'>
					<h3 className='font-bold'>Kepada / Tujuan Surat</h3>
					<Button
						onClick={() => {
							setEditTujuanIdx(null);
							setTujuanModalOpen(true);
						}}
						size='sm'
						type='button'
						variant='outline-primary'
					>
						Tambah Tujuan
					</Button>
				</div>
				{errors.tujuanSurat?.message ? (
					<p className='text-destructive text-xs'>{errors.tujuanSurat.message}</p>
				) : null}
				<SortableTable
					columns={[{ header: 'Tujuan Surat' }]}
					emptyMessage='Belum ada tujuan surat'
					invalid={Boolean(errors.tujuanSurat)}
					items={tujuanArray.fields}
					moveItem={tujuanArray.move}
					onEditPress={(index) => {
						setEditTujuanIdx(index);
						setTujuanModalOpen(true);
					}}
					onRemovePress={tujuanArray.remove}
					renderRow={(item) => <TableCell className='whitespace-normal'>{item.value}</TableCell>}
				/>
			</div>

			<div className='space-y-3'>
				<div className='flex items-center justify-between'>
					<h3 className='font-bold'>7. Hasil yang Akan Dicapai</h3>
					<Button
						onClick={() => {
							setEditHasilIdx(null);
							setHasilModalOpen(true);
						}}
						size='sm'
						type='button'
						variant='outline-primary'
					>
						Tambah Hasil
					</Button>
				</div>
				{errors.hasilDiharapkan?.message ? (
					<p className='text-destructive text-xs'>{errors.hasilDiharapkan.message}</p>
				) : null}
				<SortableTable
					columns={[{ header: 'Uraian Hasil yang Diharapkan' }]}
					emptyMessage='Belum ada hasil yang diharapkan'
					invalid={Boolean(errors.hasilDiharapkan)}
					items={hasilArray.fields}
					moveItem={hasilArray.move}
					onEditPress={(index) => {
						setEditHasilIdx(index);
						setHasilModalOpen(true);
					}}
					onRemovePress={hasilArray.remove}
					renderRow={(item) => <TableCell className='whitespace-normal'>{item.value}</TableCell>}
				/>
			</div>

			<DasarTujuanModal
				defaultValues={
					editTujuanIdx !== null
						? {
								id: tujuanArray.fields[editTujuanIdx]?.id ?? '',
								index: editTujuanIdx,
								value: tujuanArray.fields[editTujuanIdx]?.value ?? ''
							}
						: undefined
				}
				isOpen={tujuanModalOpen}
				label='Tujuan Surat'
				onAdd={(value) => tujuanArray.append({ value })}
				onClose={() => {
					setTujuanModalOpen(false);
					setEditTujuanIdx(null);
				}}
				onEdit={(index, val) => tujuanArray.update(index, { value: val.value })}
				title={editTujuanIdx !== null ? 'Ubah Tujuan Surat' : 'Tambah Tujuan Surat'}
			/>

			<DasarTujuanModal
				defaultValues={
					editHasilIdx !== null
						? {
								id: hasilArray.fields[editHasilIdx]?.id ?? '',
								index: editHasilIdx,
								value: hasilArray.fields[editHasilIdx]?.value ?? ''
							}
						: undefined
				}
				isOpen={hasilModalOpen}
				label='Hasil yang Diharapkan'
				onAdd={(value) => hasilArray.append({ value })}
				onClose={() => {
					setHasilModalOpen(false);
					setEditHasilIdx(null);
				}}
				onEdit={(index, val) => hasilArray.update(index, { value: val.value })}
				title={editHasilIdx !== null ? 'Ubah Hasil' : 'Tambah Hasil'}
			/>
		</TabsContent>
	);
};
