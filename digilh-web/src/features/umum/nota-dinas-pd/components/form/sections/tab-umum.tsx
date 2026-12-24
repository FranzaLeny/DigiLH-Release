'use client';

import { useMemo, useState } from 'react';
import {
	type Control,
	type UseFormSetValue,
	useFieldArray,
	useFormState,
	useWatch
} from 'react-hook-form';

import { DasarTujuanModal } from '@/features/umum/perjalanan-dinas/components/form/modals';
import { SortableTable } from '@/features/umum/perjalanan-dinas/components/form/sortable';
import { AlertSkpdPrerequisites } from '@/features/umum/skpd/components/common/alert-skpd-prerequisites';
import { FormSkpdField } from '@/features/umum/skpd/components/common/field-skpd';
import type { SkpdListItem } from '@/features/umum/skpd/types';
import { DateRangeField } from '@/shared/components/field/date-range';
import { FormTahunField } from '@/shared/components/field/tahun';
import { FormTextField } from '@/shared/components/field/text';
import { FormTextareaField } from '@/shared/components/field/textarea';
import { Button } from '@/shared/components/ui/shadcn/button';
import { TableCell } from '@/shared/components/ui/shadcn/table';
import { TabsContent } from '@/shared/components/ui/shadcn/tabs';
import { STATUS } from '@/shared/constants/status';
import { differenceInDays, formatPlainDate, parsePlainDate } from '@/shared/utils/date';
import type { InputNotaDinasSchema, OutputNotaDinasSchema } from '../../../schema';

type TabUmumProps = {
	control: Control<InputNotaDinasSchema, unknown, OutputNotaDinasSchema>;
	setValue: UseFormSetValue<InputNotaDinasSchema>;
};

const getValueDate = (value?: string | null) => (value ? parsePlainDate(value) : undefined);

export const TabUmum = ({ control, setValue }: TabUmumProps) => {
	const { defaultValues, errors } = useFormState({ control });
	const jumlahHari = useWatch({ control, name: 'jumlahHari' });
	const skpdId = useWatch({ control, name: 'skpdId' });
	const tahun = useWatch({ control, name: 'tahun' });

	const [isModalOpen, setIsModalOpen] = useState(false);
	const [editIndex, setEditIndex] = useState<number | null>(null);

	const { fields, append, remove, update, move } = useFieldArray({ control, name: 'dasar' });

	const handleSkpdChange = (skpd?: SkpdListItem | null) => {
		if (skpd?.nama) {
			setValue('namaSkpd', skpd.nama, { shouldValidate: true, shouldDirty: true });
		}
	};

	const handleWaktuChange = (value?: { from: Date | undefined; to?: Date | undefined }) => {
		setValue('tanggalBerangkat', value?.from ? formatPlainDate(value.from) : '', {
			shouldValidate: true,
			shouldDirty: true
		});
		setValue('tanggalPulang', value?.to ? formatPlainDate(value.to) : '', {
			shouldValidate: true,
			shouldDirty: true
		});
		const diff = value?.from && value?.to ? differenceInDays(value.to, value.from) + 1 : 0;
		setValue('jumlahHari', diff, { shouldValidate: true, shouldDirty: true });
	};

	const defaultSelected = useMemo(() => {
		if (defaultValues?.tanggalBerangkat || defaultValues?.tanggalPulang) {
			return {
				from: getValueDate(defaultValues?.tanggalBerangkat),
				to: getValueDate(defaultValues?.tanggalPulang)
			};
		}
		return undefined;
	}, [defaultValues?.tanggalBerangkat, defaultValues?.tanggalPulang]);

	return (
		<TabsContent className='card @container m-0' value='umum'>
			<div className='form-content mb-4 border-b pb-4'>
				<FormSkpdField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					control={control}
					fieldName='skpdId'
					label='OPD / Sub-OPD'
					onValueChange={handleSkpdChange}
					params={{ status: STATUS.ACTIVE }}
					required
				/>
				<AlertSkpdPrerequisites
					className='min-w-full!'
					requireKopSurat
					requirePegawai
					requirePenomoranSk
					skpdId={skpdId}
					tahun={tahun}
				/>
				<FormTextField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					control={control}
					fieldName='namaSkpd'
					label='Nama OPD / Sub-OPD (Snapshot)'
					required
				/>
				<FormTahunField
					className='@lg:min-w-[calc(25%-var(--spacing)*4)]'
					control={control}
					fieldName='tahun'
					label='Tahun'
					required
				/>
				<DateRangeField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					defaultSelected={defaultSelected}
					errorMessage={errors?.tanggalBerangkat?.message || errors?.tanggalPulang?.message}
					invalid={Boolean(errors?.tanggalBerangkat || errors?.tanggalPulang)}
					label={`Waktu Pelaksanaan (${jumlahHari || 0} hari)`}
					onSelect={handleWaktuChange}
				/>
				<FormTextField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					control={control}
					fieldName='tempatTujuan'
					label='Tempat Tujuan'
					required
				/>
				<FormTextareaField
					className='w-full'
					control={control}
					fieldName='maksudPd'
					label='Maksud Perjalanan Dinas'
					required
				/>
				<FormTextField
					className='w-full'
					control={control}
					fieldName='keterangan'
					label='Keterangan (Opsional)'
				/>
			</div>

			<div className='space-y-3'>
				<div className='flex items-center justify-between'>
					<h3 className='font-bold'>1. Dasar Nota Dinas</h3>
					<Button
						onClick={() => {
							setEditIndex(null);
							setIsModalOpen(true);
						}}
						size='sm'
						type='button'
						variant='outline-primary'
					>
						Tambah Dasar
					</Button>
				</div>
				{errors.dasar?.message ? (
					<p className='text-destructive text-xs'>{errors.dasar.message}</p>
				) : null}
				<SortableTable
					columns={[{ header: 'Uraian Dasar' }]}
					emptyMessage='Belum ada dasar pelaksanaan'
					invalid={Boolean(errors.dasar)}
					items={fields}
					moveItem={move}
					onEditPress={(index) => {
						setEditIndex(index);
						setIsModalOpen(true);
					}}
					onRemovePress={remove}
					renderRow={(item) => <TableCell className='whitespace-normal'>{item.value}</TableCell>}
				/>
			</div>

			<DasarTujuanModal
				defaultValues={
					editIndex !== null
						? { id: fields[editIndex]?.id ?? '', index: editIndex, value: fields[editIndex]?.value ?? '' }
						: undefined
				}
				isOpen={isModalOpen}
				label='Dasar Pelaksanaan'
				onAdd={(value) => append({ value })}
				onClose={() => {
					setIsModalOpen(false);
					setEditIndex(null);
				}}
				onEdit={(index, val) => update(index, { value: val.value })}
				title={editIndex !== null ? 'Ubah Dasar' : 'Tambah Dasar'}
			/>
		</TabsContent>
	);
};
