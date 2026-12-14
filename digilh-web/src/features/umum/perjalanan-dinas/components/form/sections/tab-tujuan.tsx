'use client';

import { useMemo, useState } from 'react';
import { type Control, useFieldArray, useFormState, useWatch } from 'react-hook-form';

import type {
	InputCreateSchema,
	OutputCreateSchema
} from '@/features/umum/perjalanan-dinas/schema';
import { FormTextField } from '@/shared/components/field/text';
import { FormTextareaField } from '@/shared/components/field/textarea';
import { Button } from '@/shared/components/ui/shadcn/button';
import { TableCell } from '@/shared/components/ui/shadcn/table';
import { TabsContent } from '@/shared/components/ui/shadcn/tabs';
import { cn } from '@/shared/utils/css';
import { formatDate, getYear } from '@/shared/utils/date';
import { terbilang } from '@/shared/utils/number';
import { DasarTujuanModal } from '../modals';
import { SortableTable } from '../sortable';

type TabTujuanProps = { control: Control<InputCreateSchema, unknown, OutputCreateSchema> };

export const TabTujuan = ({ control }: TabTujuanProps) => {
	const [isModalTujuanOpen, setIsModalTujuanOpen] = useState(false);
	const [editTujuanIndex, setEditTujuanIndex] = useState<number | null>(null);
	const { errors } = useFormState({ control });

	const jumlahHari = useWatch({ control, name: 'jumlahHari' });
	const maksudPd = useWatch({ control, name: 'maksudPd' });
	const maksudPdLanjutan = useWatch({ control, name: 'maksudPdLanjutan' });
	const tanggalBerangkat = useWatch({ control, name: 'tanggalBerangkat' });
	const tanggalPulang = useWatch({ control, name: 'tanggalPulang' });
	const lokasi = useWatch({ control, name: 'tempatTujuan' });
	const isLanjutan = useWatch({ control, name: 'isLanjutan' });

	const {
		fields: tujuanFields,
		append: appendTujuan,
		remove: removeTujuan,
		update: updateTujuan,
		move: moveTujuan
	} = useFieldArray({ control, name: 'tujuan' });

	const generateTujuanLanjutan = () => {
		const tgglBerangkat = formatDate(tanggalBerangkat, 'd MMM');
		const tgglPulang = formatDate(tanggalPulang, `d MMMM 'tahun' yyyy`);
		let tujuan = `${maksudPdLanjutan} pada tanggal ${tgglBerangkat} di ${lokasi}`;
		if (jumlahHari > 1) {
			const yearBerangkat = getYear(tanggalBerangkat);
			const yearPulang = getYear(tanggalPulang);
			if (yearBerangkat === yearPulang) {
				tujuan = `${maksudPdLanjutan} selama ${jumlahHari} (${terbilang(jumlahHari)}) hari pada tanggal ${tgglBerangkat} s/d ${tgglPulang} di ${lokasi}`;
			} else {
				const tglBerangkat = formatDate(tanggalBerangkat, `d MMMM 'tahun' yyyy`);
				tujuan = `${maksudPdLanjutan} selama ${jumlahHari} (${terbilang(jumlahHari)}) hari pada tanggal ${tglBerangkat} s/d ${tgglPulang} di ${lokasi}`;
			}
		}

		updateTujuan(0, { tujuan });
	};

	const generateFirstTujuan = () => {
		if (isLanjutan && maksudPdLanjutan) {
			generateTujuanLanjutan();
		} else {
			const tgglBerangkat = formatDate(tanggalBerangkat, 'd MMMM');
			const tgglPulang = formatDate(tanggalPulang, `d MMMM 'tahun' yyyy`);
			let tujuan = `${maksudPd} pada tanggal ${tgglBerangkat} di ${lokasi}`;
			if (jumlahHari > 1) {
				const yearBerangkat = getYear(tanggalBerangkat);
				const yearPulang = getYear(tanggalPulang);
				if (yearBerangkat === yearPulang) {
					tujuan = `${maksudPd} selama ${jumlahHari} (${terbilang(jumlahHari)}) hari pada tanggal ${tgglBerangkat} s/d ${tgglPulang} di ${lokasi}`;
				} else {
					const tglBerangkat = formatDate(tanggalBerangkat, `d MMMM 'tahun' yyyy`);
					tujuan = `${maksudPd} selama ${jumlahHari} (${terbilang(jumlahHari)}) hari pada tanggal ${tglBerangkat} s/d ${tgglPulang} di ${lokasi}`;
				}
			}
			updateTujuan(0, { tujuan });
		}
	};
	const canGenerateFirstTujuan =
		!!maksudPd && !!lokasi && !!tanggalBerangkat && !!tanggalPulang && !!jumlahHari;

	const error = useMemo(() => {
		const errorsTujuan = errors.tujuan;
		if (Array.isArray(errorsTujuan)) {
			return { message: 'Data tujuan tidak sessuai', rows: errorsTujuan.map((err) => !!err) };
		}
		if (errorsTujuan?.message) {
			return { message: errorsTujuan.message, rows: null };
		}
		return { message: null, rows: null };
	}, [errors.tujuan]);

	return (
		<TabsContent className='card @container m-0' value='tujuan'>
			<div className='form-content mb-4 border-b pb-4'>
				<FormTextField control={control} fieldName='tempatTujuan' label='Tempat Tujuan' required />
				<FormTextareaField control={control} fieldName='maksudPd' label='Maksud Perjalanan' required />
				<FormTextareaField
					control={control}
					disabled={!isLanjutan}
					fieldName='maksudPdLanjutan'
					label='Maksud Perjalanan Lanjutan'
					required={Boolean(isLanjutan)}
				/>
			</div>

			<div className='space-y-4'>
				<div className='space-y-4'>
					<div className='flex items-center justify-between'>
						<h3 className='font-bold'>Tujuan Perjalanan Dinas</h3>
						<div className='flex items-center gap-2'>
							<Button
								disabled={!canGenerateFirstTujuan}
								onClick={generateFirstTujuan}
								size='sm'
								type='button'
							>
								<span className='not-sm:hidden'>Ambil dari Maksud</span>
								<span className='sm:hidden'>Auto</span>
							</Button>
							<Button onClick={() => setIsModalTujuanOpen(true)} size='sm' type='button'>
								<span className='not-sm:hidden'>Tambah Tujuan</span>
								<span className='sm:hidden'>Tambah</span>
							</Button>
						</div>
					</div>

					<SortableTable
						columns={[{ header: 'Tujuan', className: 'text-start' }]}
						emptyMessage='Belum ada tujuan'
						invalid={!!errors.tujuan}
						items={tujuanFields}
						moveItem={moveTujuan}
						onEditPress={(index) => {
							setEditTujuanIndex(index);
							setIsModalTujuanOpen(true);
						}}
						onRemovePress={(index) => removeTujuan(index)}
						renderRow={(item, index) => (
							<TableCell className={cn(error?.rows?.at(index) && 'text-destructive')}>
								{item.tujuan}
							</TableCell>
						)}
					/>
					{error.message && <p className='text-destructive text-sm'>{error.message}</p>}
				</div>

				<DasarTujuanModal
					defaultValues={
						editTujuanIndex !== null
							? {
									value: tujuanFields[editTujuanIndex].tujuan,
									index: editTujuanIndex,
									id: tujuanFields[editTujuanIndex].id
								}
							: undefined
					}
					isOpen={isModalTujuanOpen}
					label='Tujuan Perjalanan'
					onAdd={(val) => appendTujuan({ tujuan: val })}
					onClose={() => {
						setIsModalTujuanOpen(false);
						setEditTujuanIndex(null);
					}}
					onEdit={(idx, val) => updateTujuan(idx, { tujuan: val.value })}
					title='Tambah Tujuan'
				/>
			</div>
		</TabsContent>
	);
};
