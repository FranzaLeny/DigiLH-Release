'use client';

import { useEffect, useMemo, useState } from 'react';
import {
	type Control,
	type UseFormTrigger,
	useFieldArray,
	useFormState,
	useWatch
} from 'react-hook-form';
import { toast } from 'sonner';

import { usePangkatGolongan } from '@/features/umum/pangkat-golongan/hooks';
import { useGetManyPelaksana } from '@/features/umum/perjalanan-dinas/hooks';
import {
	DUPLICATE_PEGAWAI_MESSAGE,
	type InputCreateSchema,
	type OutputCreateSchema
} from '@/features/umum/perjalanan-dinas/schema';
import { Button } from '@/shared/components/ui/shadcn/button';
import { TabsContent } from '@/shared/components/ui/shadcn/tabs';
import { STATUS } from '@/shared/constants/status';
import { cn } from '@/shared/utils/css';
import { formatDate } from '@/shared/utils/date';
import { formatNip } from '@/shared/utils/nip';
import { PelaksanaModal } from '../modals';
import { SortableTable } from '../sortable';

type TabPelaksanaProps = {
	control: Control<InputCreateSchema, unknown, OutputCreateSchema>;
	idPerjalananDinas?: string;
	trigger?: UseFormTrigger<InputCreateSchema>;
};

type PelaksanaItemInput = InputCreateSchema['pelaksana'][number];

const escapeString = (str: string) =>
	str
		.toLocaleLowerCase()
		.trim()
		.replace(/[^a-zA-Z0-9]/g, '');

const getPelaksanaRowErrorMessage = (rowError: unknown): string | null => {
	if (!rowError || typeof rowError !== 'object') return null;
	if ('message' in rowError && typeof rowError.message === 'string' && rowError.message) {
		return rowError.message;
	}
	if (
		'pegawaiId' in rowError &&
		rowError.pegawaiId &&
		typeof rowError.pegawaiId === 'object' &&
		'message' in rowError.pegawaiId &&
		typeof rowError.pegawaiId.message === 'string'
	) {
		return rowError.pegawaiId.message;
	}
	for (const val of Object.values(rowError)) {
		if (
			val &&
			typeof val === 'object' &&
			'message' in val &&
			typeof val.message === 'string' &&
			val.message
		) {
			return val.message;
		}
	}
	return null;
};

export const TabPelaksana = ({ control, idPerjalananDinas, trigger }: TabPelaksanaProps) => {
	const [isModalPelaksanaOpen, setIsModalPelaksanaOpen] = useState(false);
	const [editPelaksanaIndex, setEditPelaksanaIndex] = useState<number | null>(null);
	const { errors } = useFormState({ control });
	const {
		fields: pelaksanaFields,
		append: appendPelaksana,
		remove: removePelaksana,
		update: updatePelaksana,
		move: movePelaksana
	} = useFieldArray({ control, name: 'pelaksana' });

	const [tanggalBerangkat, tanggalPulang] = useWatch({
		control,
		name: ['tanggalBerangkat', 'tanggalPulang']
	});

	const {
		data: overlapData,
		refetch,
		isFetching
	} = useGetManyPelaksana(
		{ tanggalBerangkat, tanggalPulang, excludeId: idPerjalananDinas },
		{ enabled: !!tanggalBerangkat && !!tanggalPulang }
	);

	const overlapMap = useMemo(() => {
		const noId = new Map<string, { keterangan: string; locked?: boolean }>();
		const map = new Map<string, { keterangan: string; locked?: boolean }>();
		overlapData?.items?.forEach((item) => {
			let keterangan = `Ada tugas lain, ${item.maksudPd} di ${item.tempatTujuan} pada ${formatDate(item.tanggalBerangkat, 'PPPP')}`;
			if (item.jumlahHari > 1) {
				keterangan += ` s/d ${formatDate(item.tanggalPulang, 'PPPP')}`;
			}
			const isLocked = item.spdStatus === STATUS.REGISTERED || item.status === STATUS.REGISTERED;
			if (item.pegawaiId) {
				map.set(item.pegawaiId, { keterangan, locked: isLocked });
			} else {
				noId.set(escapeString(item.nama), { keterangan, locked: isLocked });
			}
		});
		return { names: noId, ids: map };
	}, [overlapData]);

	const { displayPangkat } = usePangkatGolongan();

	const excludedPegawaiIds = useMemo(
		() =>
			pelaksanaFields
				.filter((_, index) => index !== editPelaksanaIndex)
				.map((item) => item.pegawaiId)
				.filter((id): id is string => Boolean(id)),
		[pelaksanaFields, editPelaksanaIndex]
	);

	useEffect(() => {
		const seen = new Set<string>();
		const hasDuplicate = pelaksanaFields.some((item) => {
			if (!item.pegawaiId) return false;
			if (seen.has(item.pegawaiId)) return true;
			seen.add(item.pegawaiId);
			return false;
		});
		if (hasDuplicate) {
			void trigger?.('pelaksana');
		}
	}, [pelaksanaFields, trigger]);

	const hasDuplicatePegawaiId = (pegawaiId?: string | null, ignoreIndex?: number) => {
		if (!pegawaiId) return false;
		return pelaksanaFields.some(
			(item, index) => index !== ignoreIndex && item.pegawaiId === pegawaiId
		);
	};

	const handleAddPelaksana = (val: PelaksanaItemInput) => {
		if (hasDuplicatePegawaiId(val.pegawaiId)) {
			toast.error('Gagal', { description: DUPLICATE_PEGAWAI_MESSAGE });
			return;
		}
		appendPelaksana(val);
		void trigger?.('pelaksana');
	};

	const handleEditPelaksana = (index: number, value: PelaksanaItemInput) => {
		if (hasDuplicatePegawaiId(value.pegawaiId, index)) {
			toast.error('Gagal', { description: DUPLICATE_PEGAWAI_MESSAGE });
			return;
		}
		updatePelaksana(index, value);
		void trigger?.('pelaksana');
	};

	const handleRemovePelaksana = (index: number) => {
		removePelaksana(index);
		void trigger?.('pelaksana');
	};

	const errorsPelaksana = useMemo(() => {
		if (errors.pelaksana?.message) {
			return { message: errors.pelaksana.message, rows: null as (string | null)[] | null };
		}
		if (Array.isArray(errors?.pelaksana)) {
			const rowMessages = Array.from(errors.pelaksana, (err) => getPelaksanaRowErrorMessage(err));
			const uniqueMessages = [...new Set(rowMessages.filter((msg): msg is string => Boolean(msg)))];
			const rootMessage =
				'root' in errors.pelaksana &&
				errors.pelaksana.root &&
				typeof errors.pelaksana.root === 'object' &&
				'message' in errors.pelaksana.root &&
				typeof errors.pelaksana.root.message === 'string'
					? errors.pelaksana.root.message
					: null;
			return {
				message: rootMessage || uniqueMessages[0] || 'Data pelaksana tidak sesuai',
				rows: rowMessages
			};
		}
		return { message: null, rows: null };
	}, [errors.pelaksana]);

	return (
		<TabsContent className='card m-0' value='pelaksana'>
			<div className='space-y-4'>
				<div className='flex w-full flex-wrap items-center justify-between gap-4'>
					<h3 className='flex-1 font-bold'>Daftar Pelaksana</h3>
					<div className='flex w-full flex-none flex-wrap items-center justify-end gap-2'>
						<Button
							disabled={isFetching}
							onClick={() => refetch()}
							size='sm'
							type='button'
							variant='outline'
						>
							<span className='not-sm:hidden'>Periksa Pelaksana</span>
							<span className='sm:hidden'>Periksa</span>
						</Button>
						<Button onClick={() => setIsModalPelaksanaOpen(true)} size='sm' type='button'>
							<span className='not-sm:hidden'>Tambah Pelaksana</span>
							<span className='sm:hidden'>Tambah</span>
						</Button>
					</div>
				</div>
				{errorsPelaksana.message && (
					<p className='text-destructive text-xs'>{errorsPelaksana.message}</p>
				)}
				<SortableTable
					columns={[
						{ header: 'Pelaksana', className: 'table-cell' },
						{ header: 'Jabatan / Unit', className: 'hidden lg:table-cell' },
						{ header: 'Pangkat', className: 'hidden lg:table-cell' },
						{ header: 'Keterangan', className: 'hidden lg:table-cell' }
					]}
					emptyMessage='Belum ada pelaksana'
					invalid={!!errors.pelaksana}
					items={pelaksanaFields}
					moveItem={movePelaksana}
					onEditPress={(index) => {
						setEditPelaksanaIndex(index);
						setIsModalPelaksanaOpen(true);
					}}
					onRemovePress={handleRemovePelaksana}
					renderRow={(item, i) => {
						const conflictData = item.pegawaiId
							? overlapMap.ids.get(item.pegawaiId)
							: overlapMap.names.get(escapeString(item.nama));
						const rowErrorMessage = errorsPelaksana.rows?.at(i);

						return (
							<>
								<td
									className={cn(
										'block px-1 not-lg:py-2 lg:table-cell lg:py-1',
										rowErrorMessage && 'border-destructive border'
									)}
								>
									<div className='font-medium'>
										<span className='lg:hidden'>Nama : </span>
										{item.nama}
									</div>
									<div className='text-muted-foreground text-xs'>{formatNip(item.nip, 'NIP')}</div>
									{rowErrorMessage && (
										<div className='text-destructive mt-0.5 text-xs'>{rowErrorMessage}</div>
									)}
								</td>
								<td className='block px-1 lg:table-cell'>
									<div className='font-medium'>
										<span className='lg:hidden'>Jabatan : </span>
										{item.jabatan}
									</div>
									<div className='text-muted-foreground text-xs'>
										<span className='lg:hidden'>Unit Kerja : </span>
										{item.unitKerja}
									</div>
								</td>
								<td className='block px-1 lg:table-cell'>
									<div className='font-medium'>
										<span className='lg:hidden'>Pangkat : </span>
										{displayPangkat(item.pangkatGol)}
									</div>
								</td>
								<td
									className={cn(
										'block px-1 not-lg:pb-2 lg:table-cell',
										conflictData ? (conflictData.locked ? 'bg-red-200/50' : 'bg-yellow-500/50') : ''
									)}
								>
									<div className='font-medium whitespace-normal'>
										<span className='lg:hidden'>Keterangan : </span>
										{conflictData ? conflictData.keterangan : item.keterangan}
									</div>
								</td>
							</>
						);
					}}
				/>
				<PelaksanaModal
					defaultValues={
						editPelaksanaIndex !== null
							? { index: editPelaksanaIndex, value: pelaksanaFields[editPelaksanaIndex] }
							: { value: { nomorUrut: 1, isPengikut: pelaksanaFields.length ? 1 : 0 } }
					}
					excludedPegawaiIds={excludedPegawaiIds}
					isEdit={editPelaksanaIndex !== null}
					isOpen={isModalPelaksanaOpen}
					onAdd={handleAddPelaksana}
					onClose={() => {
						setIsModalPelaksanaOpen(false);
						setEditPelaksanaIndex(null);
					}}
					onEdit={handleEditPelaksana}
				/>
			</div>
		</TabsContent>
	);
};
