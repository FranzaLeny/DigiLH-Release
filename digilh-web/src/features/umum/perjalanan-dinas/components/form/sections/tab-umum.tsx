'use client';

import { useMemo, useState } from 'react';
import {
	type Control,
	type UseFormSetValue,
	useFieldArray,
	useFormState,
	useWatch
} from 'react-hook-form';

import { AlertSkpdPrerequisites } from '@/features/umum/skpd/components/common/alert-skpd-prerequisites';
import { FormSkpdField } from '@/features/umum/skpd/components/common/field-skpd';
import { FormBooleanField } from '@/shared/components/field/boolean';
import { DateRangeField } from '@/shared/components/field/date-range';
import { FormTahunField } from '@/shared/components/field/tahun';
import { FormTextField, TextField } from '@/shared/components/field/text';
import { Button } from '@/shared/components/ui/shadcn/button';
import { TableCell } from '@/shared/components/ui/shadcn/table';
import { TabsContent } from '@/shared/components/ui/shadcn/tabs';
import { STATUS } from '@/shared/constants/status';
import { cn } from '@/shared/utils/css';
import { differenceInDays, formatPlainDate, parsePlainDate } from '@/shared/utils/date';
import { terbilang } from '@/shared/utils/number';
import type { InputCreateSchema, OutputCreateSchema } from '../../../schema';
import { DasarTujuanModal } from '../modals';
import { SortableTable } from '../sortable';

type TabUmumProps = {
	control: Control<InputCreateSchema, unknown, OutputCreateSchema>;
	setValue: UseFormSetValue<InputCreateSchema>;
};

const getValueDate = (value?: string | null) => {
	if (!value) return new Date();
	return parsePlainDate(value) || new Date();
};

export const TabUmum = ({ control, setValue }: TabUmumProps) => {
	const { defaultValues, errors } = useFormState({ control });
	const jumlahHari = useWatch({ control, name: 'jumlahHari' });
	const skpdId = useWatch({ control, name: 'skpdId' });
	const tahun = useWatch({ control, name: 'tahun' });
	const withSpd = useWatch({ control, name: 'withSpd' });

	const [isModalDasarOpen, setIsModalDasarOpen] = useState(false);
	const [editDasarIndex, setEditDasarIndex] = useState<number | null>(null);

	const {
		fields: dasarFields,
		append: appendDasar,
		remove: removeDasar,
		update: updateDasar,
		move: moveDasar
	} = useFieldArray({ control, name: 'dasar' });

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

	const errorDasar = useMemo(() => {
		if (errors.dasar?.message) {
			return { message: errors.dasar.message, rows: null };
		}
		if (Array.isArray(errors?.dasar)) {
			return { message: 'Data dasar tidak sessuai', rows: errors?.dasar?.map((err) => !!err) };
		}
		return { message: null, rows: null };
	}, [errors.dasar]);

	const jumlahHariWarning = useMemo(() => {
		const hari = Number(jumlahHari || 0);
		if (hari > 8) {
			return 'Melebihi batas maksimal 8 hari (termasuk antar kendaraan dinas dalam provinsi, Pasal 14). Pastikan ada persetujuan PA/KPA.';
		}
		if (hari > 6) {
			return 'Melebihi batas standar luar provinsi 6 hari (Pasal 12 ayat 2). Pastikan ada dasar/persetujuan PA/KPA.';
		}
		if (hari > 5) {
			return 'Melebihi batas standar luar daerah dalam provinsi 5 hari (Pasal 12 ayat 1 huruf c).';
		}
		if (hari > 4) {
			return 'Catatan: batas ke Flores Timur 3 hari, Kota/Kab. Kupang & Sikka 4 hari (Pasal 12 ayat 1 huruf a–b).';
		}
		return null;
	}, [jumlahHari]);

	return (
		<TabsContent className='card @container m-0' value='umum'>
			<div className='form-content'>
				<FormBooleanField
					className='@lg:min-w-[calc(25%-var(--spacing)*4)]'
					control={control}
					fieldName='isLanjutan'
					label='Lanjutan?'
					required
					type='number'
				/>
				<FormBooleanField
					className='@lg:min-w-[calc(25%-var(--spacing)*4)]'
					control={control}
					description='Kota Lewoleba ≤ 8 jam cukup SP/ST tanpa SPD (Pasal 7 ayat 4)'
					fieldName='withSpd'
					label='Dengan SPD?'
					required
					type='number'
				/>

				<TextField
					className='@lg:min-w-[calc(25%-var(--spacing)*4)]'
					description={jumlahHariWarning || 'Akan terisi otomatis berdasarkan tanggal perjalanan'}
					label='Jumlah Hari'
					name='jumlahHari'
					readOnly
					required
					value={`${jumlahHari || 0} (${terbilang(jumlahHari || 0)}) hari`}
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
					label='Tanggal Perjalanan'
					onSelect={handleWaktuChange}
				/>

				<FormSkpdField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					control={control}
					fieldName='skpdId'
					label='SKPD'
					params={{ status: STATUS.ACTIVE, isSubUnit: 0 }}
					required
				/>
				<AlertSkpdPrerequisites
					className='min-w-full!'
					requireKopSurat
					requirePegawai
					requirePenomoranSpd={!!withSpd}
					requirePenomoranSt
					requireSubKegiatan={!!withSpd}
					skpdId={skpdId}
					tahun={tahun}
				/>

				<FormTextField
					control={control}
					fieldName='tempatBerangkat'
					label='Tempat Berangkat'
					required
				/>

				<div className='space-y-4 pt-4'>
					<div className='flex items-center justify-between'>
						<h3 className='font-medium'>Daftar Dasar</h3>
						<Button onClick={() => setIsModalDasarOpen(true)} size='sm' type='button'>
							<span className='not-sm:hidden'>Tambah Dasar</span>
							<span className='sm:hidden'>Tambah</span>
						</Button>
					</div>
					<SortableTable
						columns={[{ header: 'Dasar', className: 'text-start' }]}
						emptyMessage='Belum ada dasar'
						invalid={!!errors.dasar}
						items={dasarFields}
						moveItem={moveDasar}
						onEditPress={(index) => {
							setEditDasarIndex(index);
							setIsModalDasarOpen(true);
						}}
						onRemovePress={(index) => removeDasar(index)}
						renderRow={(item, index) => (
							<TableCell className={cn('font-medium', errorDasar?.rows?.at(index) && 'text-destructive')}>
								{item.dasar}
							</TableCell>
						)}
					/>
					{errorDasar.message && <p className='text-destructive text-xs'>{errorDasar.message}</p>}
				</div>
			</div>

			<DasarTujuanModal
				defaultValues={
					editDasarIndex !== null
						? {
								value: dasarFields[editDasarIndex].dasar,
								index: editDasarIndex,
								id: dasarFields[editDasarIndex].id
							}
						: undefined
				}
				isOpen={isModalDasarOpen}
				label='Dasar Perjalanan'
				onAdd={(val) => appendDasar({ dasar: val })}
				onClose={() => {
					setIsModalDasarOpen(false);
					setEditDasarIndex(null);
				}}
				onEdit={(idx, val) => updateDasar(idx, { dasar: val.value })}
				title='Tambah Dasar'
			/>
		</TabsContent>
	);
};
