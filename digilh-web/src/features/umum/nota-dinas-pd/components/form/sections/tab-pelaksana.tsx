'use client';

import { useMemo, useState } from 'react';
import { type Control, useFieldArray, useFormState } from 'react-hook-form';

import { PelaksanaModal } from '@/features/umum/perjalanan-dinas/components/form/modals';
import { SortableTable } from '@/features/umum/perjalanan-dinas/components/form/sortable';
import { Button } from '@/shared/components/ui/shadcn/button';
import { TableCell } from '@/shared/components/ui/shadcn/table';
import { TabsContent } from '@/shared/components/ui/shadcn/tabs';
import { formatDate } from '@/shared/utils/date';
import { formatNip } from '@/shared/utils/nip';
import type { InputNotaDinasSchema, OutputNotaDinasSchema } from '../../../schema';

type TabPelaksanaProps = { control: Control<InputNotaDinasSchema, unknown, OutputNotaDinasSchema> };

export const TabPelaksana = ({ control }: TabPelaksanaProps) => {
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [editIndex, setEditIndex] = useState<number | null>(null);
	const { errors } = useFormState({ control });

	const { fields, append, remove, update, move } = useFieldArray({ control, name: 'pelaksana' });

	const excludedPegawaiIds = useMemo(
		() =>
			fields
				.filter((_, idx) => idx !== editIndex)
				.map((f) => f.pegawaiId)
				.filter((id): id is string => Boolean(id)),
		[fields, editIndex]
	);

	return (
		<TabsContent className='card @container m-0 space-y-4' value='pelaksana'>
			<div className='flex items-center justify-between'>
				<h3 className='font-bold'>3. Pelaksana Perjalanan Dinas</h3>
				<Button
					onClick={() => {
						setEditIndex(null);
						setIsModalOpen(true);
					}}
					size='sm'
					type='button'
					variant='outline-primary'
				>
					Tambah Pelaksana
				</Button>
			</div>

			{errors.pelaksana?.message ? (
				<p className='text-destructive text-xs'>{errors.pelaksana.message}</p>
			) : null}

			<SortableTable
				columns={[
					{ header: 'Nama / NIP / Tgl Lahir' },
					{ header: 'Jabatan / Unit Kerja' },
					{ header: 'Jenis' },
					{ header: 'Peran' }
				]}
				emptyMessage='Belum ada pelaksana perjalanan dinas'
				invalid={Boolean(errors.pelaksana)}
				items={fields}
				moveItem={move}
				onEditPress={(index) => {
					setEditIndex(index);
					setIsModalOpen(true);
				}}
				onRemovePress={remove}
				renderRow={(item) => (
					<>
						<TableCell className='whitespace-normal'>
							<div className='font-medium'>{item.nama}</div>
							{item.nip ? (
								<div className='text-muted-foreground text-xs'>
									{formatNip(item.nip, item.jenisPegawai === 'PPPK' ? 'NIPPPK' : 'NIP')}
								</div>
							) : null}
							{item.tanggalLahir ? (
								<div className='text-muted-foreground text-xs'>
									Lahir: {formatDate(item.tanggalLahir, 'dd/MM/yyyy')}
								</div>
							) : null}
						</TableCell>
						<TableCell className='whitespace-normal'>
							<div>{item.jabatan}</div>
							<div className='text-muted-foreground text-xs'>{item.unitKerja}</div>
						</TableCell>
						<TableCell>{item.jenisPegawai}</TableCell>
						<TableCell>{item.isPengikut === 1 ? 'Pengikut' : 'Pelaksana'}</TableCell>
					</>
				)}
			/>

			<PelaksanaModal
				defaultValues={editIndex !== null ? { index: editIndex, value: fields[editIndex] } : undefined}
				excludedPegawaiIds={excludedPegawaiIds}
				isEdit={editIndex !== null}
				isOpen={isModalOpen}
				onAdd={(data) => append({ ...data, nomorUrut: fields.length + 1 })}
				onClose={() => {
					setIsModalOpen(false);
					setEditIndex(null);
				}}
				onEdit={(index, data) => update(index, { ...data, nomorUrut: index + 1 })}
			/>
		</TabsContent>
	);
};
