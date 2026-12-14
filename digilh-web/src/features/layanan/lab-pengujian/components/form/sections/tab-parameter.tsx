'use client';

import { EditIcon, PlusCircleIcon, Trash2Icon, UsersIcon } from 'lucide-react';
import { useState } from 'react';
import { type Control, type UseFormSetValue, useController, useFieldArray } from 'react-hook-form';
import { toast } from 'sonner';

import { usePangkatGolongan } from '@/features/umum/pangkat-golongan/hooks';
import { SelectPegawai } from '@/features/umum/pegawai/components/common/field-pegawai';
import type { PegawaiListItem } from '@/features/umum/pegawai/types';
import { TextField } from '@/shared/components/field/text';
import { Button } from '@/shared/components/ui/shadcn/button';
import { TabsContent } from '@/shared/components/ui/tabs';
import { cn } from '@/shared/utils/css';
import type { InputCreateSchema } from '../../../schema';
import type { LabPengujianDetailInput } from '../../../types';
import { getGroupReportLabel } from '../../../utils/group-parameter';
import { ParameterUjiModal } from '../parameter-modal';

type TabParameterProps = {
	control: Control<InputCreateSchema>;
	setValue: UseFormSetValue<InputCreateSchema>;
	disabled?: boolean;
};

export const TabParameter = ({ control, setValue, disabled = false }: TabParameterProps) => {
	const { fields, append, remove, update } = useFieldArray({ control, name: 'detail' });
	const {
		fieldState: { error },
		field: { value: watchedDetail, onBlur }
	} = useController({ control, name: 'detail' });

	const { formatPangkat } = usePangkatGolongan();
	const [defaultPetugasId, setDefaultPetugasId] = useState<string>('');
	const [defaultPetugas, setDefaultPetugas] = useState<PegawaiListItem | null>(null);

	// Modal State
	const [isParamModalOpen, setIsParamModalOpen] = useState(false);
	const [editIndex, setEditIndex] = useState<number | null>(null);
	const [editData, setEditData] = useState<LabPengujianDetailInput | null>(null);

	const handleOpenAddModal = () => {
		setEditIndex(null);
		setEditData(null);
		setIsParamModalOpen(true);
	};

	const handleOpenEditModal = (index: number) => {
		const row = watchedDetail?.[index];
		if (!row) return;
		setEditIndex(index);
		setEditData(row as LabPengujianDetailInput);
		setIsParamModalOpen(true);
	};

	const handleRemoveParameter = (idx: number) => {
		remove(idx);
		onBlur();
	};
	const handleSaveParameter = (item: LabPengujianDetailInput, idx?: number | null) => {
		if (idx !== null && idx !== undefined) {
			update(idx, item);
		} else {
			append(item, { shouldFocus: true });
		}
		onBlur();
	};

	// Apply default Petugas Penguji to all rows
	const applyDefaultPetugasToAllRows = () => {
		if (!defaultPetugas) {
			toast.info('Pilih petugas penguji terlebih dahulu.');
			return;
		}

		const formattedPangkat =
			formatPangkat(defaultPetugas.kodePangkatGolongan) || defaultPetugas.kodePangkatGolongan || '';

		fields.forEach((_, idx) => {
			setValue(`detail.${idx}.petugasPengujiId`, defaultPetugas.id, { shouldDirty: true });
			setValue(`detail.${idx}.petugasPengujiNama`, defaultPetugas.nama, { shouldDirty: true });
			setValue(`detail.${idx}.petugasPengujiNip`, defaultPetugas.nip || '', { shouldDirty: true });
			setValue(
				`detail.${idx}.petugasPengujiJabatan`,
				defaultPetugas.jabatan || 'Petugas Pengambil Contoh',
				{ shouldDirty: true }
			);
			setValue(`detail.${idx}.petugasPengujiPangkat`, formattedPangkat, { shouldDirty: true });
		});
		onBlur();
		toast.success('Berhasil', {
			description: `Petugas "${defaultPetugas.nama}" diterapkan ke semua ${fields.length} baris parameter uji.`
		});
	};

	return (
		<TabsContent className='@container m-0 p-0' value='parameter'>
			<div className='form-content card'>
				<div className='min-w-full space-y-3'>
					<div className='flex flex-wrap items-center justify-between gap-2 border-b pb-3'>
						<div>
							<h4 className='text-foreground text-sm font-bold'>2. Parameter-Parameter yang Diuji</h4>
							<p className='text-muted-foreground text-xs'>
								Daftar parameter uji laboratorium, metode analisis yang digunakan, rujukan baku mutu, dan
								petugas penguji.
							</p>
						</div>
					</div>

					{/* Toolbar: Tambah Parameter & Petugas Default */}
					{!disabled && (
						<div className='bg-muted/30 flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3'>
							<Button className='gap-2' onClick={handleOpenAddModal} size='sm' type='button'>
								<PlusCircleIcon className='size-4' />
								Tambah Parameter Uji
							</Button>

							<div className='flex flex-wrap items-center gap-2'>
								<label
									className='text-foreground text-xs font-medium whitespace-nowrap'
									htmlFor='tab-select-default-petugas'
								>
									Petugas Default:
								</label>
								<SelectPegawai
									className='h-8 min-w-56 text-xs'
									id='tab-select-default-petugas'
									onChange={(id) => setDefaultPetugasId(id || '')}
									onValueChange={(peg) => {
										if (peg && !Array.isArray(peg)) {
											setDefaultPetugas(peg);
										} else {
											setDefaultPetugas(null);
										}
									}}
									placeholder='-- Pilih Petugas PPC / Penguji --'
									value={defaultPetugasId}
								/>
								<Button
									className='gap-1.5'
									disabled={!defaultPetugasId || fields.length === 0}
									onClick={applyDefaultPetugasToAllRows}
									size='sm'
									type='button'
									variant='outline'
								>
									<UsersIcon className='size-3.5' />
									Terapkan ke Semua Baris
								</Button>
							</div>
						</div>
					)}

					{/* Tabel Parameter Uji */}
					<div className='overflow-x-auto rounded-t border'>
						<table className='w-full text-xs'>
							<thead className='bg-muted text-muted-foreground border-b font-semibold'>
								<tr>
									<th className='w-10 p-2.5 text-center'>No</th>
									<th className='min-w-44 p-2.5 text-left'>Parameter & Metode</th>
									<th className='w-32 p-2.5 text-left'>Kelompok</th>
									<th className='w-20 p-2.5 text-center'>Satuan</th>
									<th className='min-w-40 p-2.5 text-left'>Petugas Penguji</th>
									<th className='w-28 p-2.5 text-center'>Baku Mutu (Lij)</th>
									<th className='w-28 p-2.5 text-center'>Hasil Uji (Ci)</th>
									{!disabled && <th className='w-24 p-2.5 text-center'>Aksi</th>}
								</tr>
							</thead>
							<tbody className='divide-y'>
								{fields.length === 0 ? (
									<tr>
										<td className='text-muted-foreground p-6 text-center' colSpan={!disabled ? 8 : 7}>
											Belum ada parameter uji. Klik <strong>Tambah Parameter Uji</strong> di atas untuk
											menambahkan parameter melalui modal.
										</td>
									</tr>
								) : (
									fields.map((field, idx) => {
										const row = watchedDetail?.[idx];
										const rowError = (
											error as unknown as
												| Record<
														number,
														{
															message?: string;
															hasil?: { message?: string };
															bakuMutu?: { message?: string };
															jenisRumus?: { message?: string };
															metodeId?: { message?: string };
															petugasPengujiId?: { message?: string };
															petugasPengujiNama?: { message?: string };
															petugasPengujiNip?: { message?: string };
															petugasPengujiJabatan?: { message?: string };
															petugasPengujiPangkat?: { message?: string };
														}
												  >
												| undefined
										)?.[idx];
										const rowErrorMessage =
											rowError?.bakuMutu?.message ||
											rowError?.hasil?.message ||
											rowError?.jenisRumus?.message ||
											rowError?.metodeId?.message ||
											rowError?.petugasPengujiId?.message ||
											rowError?.petugasPengujiNama?.message ||
											rowError?.petugasPengujiNip?.message ||
											rowError?.petugasPengujiJabatan?.message ||
											rowError?.petugasPengujiPangkat?.message ||
											rowError?.message;
										const hasError = Boolean(rowErrorMessage);
										return (
											<tr className={cn('hover:bg-muted/20', hasError && 'bg-red-500/10')} key={field.id}>
												<td className='p-2 text-center font-mono'>{idx + 1}</td>
												<td className='p-2'>
													<div className='text-foreground font-semibold'>{row?.namaParameter}</div>
													<div className='text-muted-foreground text-[11px]'>{row?.metode}</div>
													{rowErrorMessage && (
														<div className='text-destructive mt-1 text-[11px] font-medium'>{rowErrorMessage}</div>
													)}
												</td>
												<td className='p-2'>
													<span className='bg-muted text-foreground/80 inline-block rounded px-2 py-0.5 text-[11px] font-medium'>
														{getGroupReportLabel(row?.kelompokParameter || '')}
													</span>
												</td>
												<td className='text-muted-foreground p-2 text-center font-medium'>{row?.satuan}</td>
												<td className='p-2'>
													<div className='text-foreground font-medium'>{row?.petugasPengujiNama || '-'}</div>
													{row?.petugasPengujiNip && (
														<div className='text-muted-foreground text-[10px]'>NIP: {row?.petugasPengujiNip}</div>
													)}
													{row?.petugasPengujiPangkat && (
														<div className='text-muted-foreground text-[10px]'>{row?.petugasPengujiPangkat}</div>
													)}
												</td>
												<td className='p-2 text-center font-mono font-medium'>
													{row?.bakuMutu || <span className='text-muted-foreground'>-</span>}
												</td>
												<td className='p-2 text-center'>
													<TextField
														aria-label={`Hasil uji ${row?.namaParameter}`}
														className='bg-background text-foreground h-8 w-28 rounded border px-2 text-center font-mono text-xs font-semibold'
														disabled={disabled}
														label={`Hasil uji ${row?.namaParameter}`}
														onChange={(e) => {
															setValue(`detail.${idx}.hasil`, e.target.value, {
																shouldValidate: true,
																shouldDirty: true
															});
														}}
														placeholder={row?.jenisRumus === 'none' ? 'Hasil teks...' : 'Hasil...'}
														value={row?.hasil || ''}
													/>
												</td>
												{!disabled && (
													<td className='p-2 text-center'>
														<div className='flex items-center justify-center gap-1'>
															<Button
																onClick={() => handleOpenEditModal(idx)}
																size='icon-xs'
																title='Ubah Parameter'
																type='button'
																variant='ghost'
															>
																<EditIcon className='size-3.5 text-amber-600' />
															</Button>
															<Button
																onClick={() => handleRemoveParameter(idx)}
																size='icon-xs'
																title='Hapus Parameter'
																type='button'
																variant='ghost'
															>
																<Trash2Icon className='text-destructive size-3.5' />
															</Button>
														</div>
													</td>
												)}
											</tr>
										);
									})
								)}
							</tbody>
						</table>
					</div>
					{!!error && (
						<p className='text-destructive text-sm'>{error.message || 'Periksa kembali Parameter Uji'}</p>
					)}
				</div>

				<ParameterUjiModal
					defaultPetugasId={defaultPetugasId}
					editIndex={editIndex}
					initialData={editData}
					isOpen={isParamModalOpen}
					onClose={() => setIsParamModalOpen(false)}
					onSave={handleSaveParameter}
				/>
			</div>
		</TabsContent>
	);
};
