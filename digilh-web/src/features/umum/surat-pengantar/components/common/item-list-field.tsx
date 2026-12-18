'use client';

import { PlusIcon, Trash2Icon } from 'lucide-react';
import { type Control, type FieldValues, type Path, useFieldArray } from 'react-hook-form';

import { FormTextField } from '@/shared/components/field/text';
import { FormTextareaField } from '@/shared/components/field/textarea';
import { Button } from '@/shared/components/ui/shadcn/button';

type ItemListFieldProps<U extends FieldValues> = {
	control: Control<U>;
	fieldName?: Path<U>;
	label?: string;
	description?: string;
};

export const FormSuratPengantarItemsField = <U extends FieldValues>({
	control,
	fieldName = 'items' as Path<U>,
	label = 'Daftar Naskah Dinas / Barang yang Dikirim',
	description = 'Sesuai format tabel Surat Pengantar Permendagri Nomor 1 Tahun 2023 (No., Naskah Dinas/Barang, Banyaknya, Keterangan).'
}: ItemListFieldProps<U>) => {
	const { fields, append, remove } = useFieldArray({ control, name: fieldName as never });

	const handleAdd = () => {
		append({ uraian: '', banyaknya: '1 (satu) berkas', keterangan: null } as never);
	};

	return (
		<div className='min-w-full space-y-3'>
			<div className='flex flex-wrap items-center justify-between gap-2'>
				<div>
					<p className='text-sm font-medium'>
						{label} <span className='text-destructive'>*</span>
					</p>
					{description && <p className='text-muted-foreground text-xs'>{description}</p>}
				</div>
				<Button onClick={handleAdd} size='sm' type='button' variant='outline'>
					<PlusIcon className='mr-1 size-4' />
					Tambah Baris
				</Button>
			</div>

			<div className='space-y-3'>
				{fields.map((field, index) => (
					<div
						className='bg-muted/30 grid grid-cols-1 gap-3 rounded-md border p-3 md:grid-cols-12'
						key={field.id}
					>
						<div className='flex items-start justify-between md:col-span-12'>
							<span className='text-muted-foreground text-xs font-semibold'>Baris #{index + 1}</span>
							{fields.length > 1 && (
								<Button onClick={() => remove(index)} size='icon-xs' type='button' variant='destructive'>
									<Trash2Icon className='size-3.5' />
								</Button>
							)}
						</div>

						<FormTextareaField
							className='md:col-span-6'
							control={control}
							fieldName={`${fieldName}.${index}.uraian` as Path<U>}
							label='Naskah Dinas / Barang yang Dikirim'
							placeholder='Contoh: Laporan Realisasi Anggaran Triwulan IV Tahun 2026'
							required
						/>
						<FormTextField
							className='md:col-span-3'
							control={control}
							fieldName={`${fieldName}.${index}.banyaknya` as Path<U>}
							label='Banyaknya'
							placeholder='Contoh: 1 (satu) berkas'
							required
						/>
						<FormTextField
							className='md:col-span-3'
							control={control}
							fieldName={`${fieldName}.${index}.keterangan` as Path<U>}
							label='Keterangan'
							placeholder='Contoh: Disampaikan dengan hormat...'
						/>
					</div>
				))}
			</div>
		</div>
	);
};
