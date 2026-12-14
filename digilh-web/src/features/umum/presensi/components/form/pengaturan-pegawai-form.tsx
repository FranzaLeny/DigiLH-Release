'use client';

import { ChevronDown, ChevronUp, PlusIcon, RotateCcwIcon, TrashIcon } from 'lucide-react';
import { useCallback, useState, useTransition } from 'react';
import { toast } from 'sonner';

import { SelectPegawai } from '@/features/umum/pegawai/components/common/field-pegawai';
import type { PegawaiListItem } from '@/features/umum/pegawai/types';
import { Loading } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { STATUS } from '@/shared/constants/status';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getResponseError } from '@/shared/lib/api-client';
import { QUERY_KEYS } from '../../constants';
import { syncPresensiPengaturanPegawai } from '../../service';
import type { PresensiPegawaiItem, SyncPegawaiItem } from '../../types';

type PengaturanPegawaiFormProps = {
	pengaturanId: string;
	initialPegawai: PresensiPegawaiItem[];
	skpdId?: string;
	onClose: () => void;
};

type TempPegawaiItem = PresensiPegawaiItem & { isDeleted?: boolean; isNew?: boolean };

export const PengaturanPegawaiForm = ({
	pengaturanId,
	initialPegawai,
	skpdId,
	onClose
}: PengaturanPegawaiFormProps) => {
	const { invalidateQueries } = useReactQuery();
	const [isPending, startTransition] = useTransition();

	const [members, setMembers] = useState<TempPegawaiItem[]>(
		initialPegawai.map((p) => ({ ...p, isDeleted: false, isNew: false }))
	);

	const filterPegawai = useCallback(
		(pegawai: PegawaiListItem) => {
			return !members.some((m) => m.pegawaiId === pegawai.id && !m.isDeleted);
		},
		[members]
	);

	const handleAddPegawai = (pegawai?: PegawaiListItem | null) => {
		if (!pegawai) return;
		const existingIndex = members.findIndex((m) => m.pegawaiId === pegawai.id);
		if (existingIndex > -1) {
			const updated = [...members];
			updated[existingIndex].isDeleted = false;
			const activeCount = updated.filter((m) => !m.isDeleted).length;
			updated[existingIndex].nomorUrut = activeCount;
			setMembers(updated);
		} else {
			const activeCount = members.filter((m) => !m.isDeleted).length;
			const newMember: TempPegawaiItem = {
				id: `new-${Date.now()}`,
				pengaturanId,
				pegawaiId: pegawai.id,
				nama: pegawai.nama,
				nip: pegawai.nip || '-',
				jenisPegawai: pegawai.jenisPegawai || 'NON_ASN',
				jabatan: pegawai.jabatan || '-',
				status: 10,
				nomorUrut: activeCount + 1,
				isNew: true,
				isDeleted: false,
				kodePangkatGolongan: pegawai.kodePangkatGolongan || null,
				eselon: pegawai.eselon || null,
				pangkatGolongan: null,
				createdAt: new Date().toISOString(),
				updatedAt: new Date().toISOString()
			};
			setMembers([...members, newMember]);
		}
		toast.success(`${pegawai.nama} ditambahkan ke daftar.`);
	};

	const handleRemovePegawai = (index: number) => {
		const updated = [...members];
		updated[index].isDeleted = true;

		let currentNumber = 1;
		for (let i = 0; i < updated.length; i++) {
			if (!updated[i].isDeleted) {
				updated[i].nomorUrut = currentNumber++;
			}
		}

		setMembers(updated);
	};

	const handleRestorePegawai = (index: number) => {
		const updated = [...members];
		updated[index].isDeleted = false;

		const activeCount = updated.filter((m) => !m.isDeleted).length;
		updated[index].nomorUrut = activeCount;

		setMembers(updated);
	};

	const activeList = members.filter((m) => !m.isDeleted).sort((a, b) => a.nomorUrut - b.nomorUrut);
	const deletedList = members.filter((m) => m.isDeleted);

	const handleMove = (index: number, direction: 'up' | 'down') => {
		const targetIndex = direction === 'up' ? index - 1 : index + 1;

		if (targetIndex < 0 || targetIndex >= activeList.length) return;

		const originalIndex = members.findIndex((m) => m.id === activeList[index].id);
		const originalTargetIndex = members.findIndex((m) => m.id === activeList[targetIndex].id);

		if (originalIndex === -1 || originalTargetIndex === -1) return;

		const updated = [...members];
		const tempNoUrut = updated[originalIndex].nomorUrut;
		updated[originalIndex].nomorUrut = updated[originalTargetIndex].nomorUrut;
		updated[originalTargetIndex].nomorUrut = tempNoUrut;

		setMembers(updated);
	};

	const handleSave = () => {
		startTransition(async () => {
			try {
				const payloadItems: SyncPegawaiItem[] = [];

				members.forEach((member) => {
					if (member.isNew) {
						if (!member.isDeleted) {
							payloadItems.push({ pegawaiId: member.pegawaiId, nomorUrut: member.nomorUrut, isNew: true });
						}
					} else {
						if (member.isDeleted) {
							payloadItems.push({ pegawaiId: member.pegawaiId, nomorUrut: 0, isNew: false });
						} else {
							const initial = initialPegawai.find((p) => p.pegawaiId === member.pegawaiId);
							if (initial && initial.nomorUrut !== member.nomorUrut) {
								payloadItems.push({
									pegawaiId: member.pegawaiId,
									nomorUrut: member.nomorUrut,
									isNew: false
								});
							}
						}
					}
				});

				if (payloadItems.length === 0) {
					toast.info('Tidak ada perubahan anggota pegawai.');
					onClose();
					return;
				}

				await syncPresensiPengaturanPegawai(pengaturanId, { presensiPegawai: payloadItems });
				toast.success('Daftar anggota pegawai presensi berhasil diperbarui.');
				await invalidateQueries(QUERY_KEYS.all, { removeQuery: pengaturanId });
				onClose();
			} catch (e) {
				const { description } = getResponseError(e);
				toast.error('Gagal memperbarui', { description: description || 'Terjadi kesalahan sistem' });
			}
		});
	};

	return (
		<>
			{isPending && <Loading className='absolute z-50' />}
			<div className='flex flex-none justify-end space-y-2 px-4'>
				<SelectPegawai
					filter={filterPegawai}
					label={
						<>
							<PlusIcon />
							Tambah Pegawai
						</>
					}
					onValueChange={handleAddPegawai}
					params={{ skpdId: skpdId, status: STATUS.ACTIVE }}
					searchInPopup
					variant='default'
				/>
			</div>

			<div className='form-content'>
				<div>
					<h4 className='mb-2 flex items-center gap-1.5 text-xs font-bold tracking-wide text-slate-700 uppercase'>
						<span>Daftar Anggota Aktif ({activeList.length})</span>
					</h4>
					{activeList.length === 0 ? (
						<p className='text-muted-foreground py-8 text-center text-xs italic'>
							Belum ada pegawai aktif terdaftar.
						</p>
					) : (
						<div className='space-y-2'>
							{activeList.map((item, index) => {
								const originalIndex = members.findIndex((m) => m.id === item.id);
								return (
									<div
										className='flex items-center justify-between rounded-md border bg-slate-50/50 p-3 transition-colors hover:bg-slate-50'
										key={item.id}
									>
										<div className='flex items-center gap-3'>
											<span className='flex size-6 flex-none items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700'>
												{item.nomorUrut}
											</span>
											<div className='flex flex-col'>
												<span className='text-foreground flex items-center gap-1.5 text-xs font-semibold'>
													{item.nama}
													{item.isNew && (
														<span className='rounded bg-blue-600 px-1 py-0.5 text-[8px] font-semibold text-white'>
															Baru
														</span>
													)}
												</span>
												<span className='text-muted-foreground text-[10px]'>
													NIP: {item.nip} | {item.jabatan || '-'}
												</span>
											</div>
										</div>

										<div className='flex items-center gap-2'>
											<Button
												className='size-7 p-0'
												disabled={index === 0}
												onClick={() => handleMove(index, 'up')}
												size='sm'
												title='Naikkan Urutan'
												type='button'
												variant='outline'
											>
												<ChevronUp className='size-4' />
											</Button>
											<Button
												className='size-7 p-0'
												disabled={index === activeList.length - 1}
												onClick={() => handleMove(index, 'down')}
												size='sm'
												title='Turunkan Urutan'
												type='button'
												variant='outline'
											>
												<ChevronDown className='size-4' />
											</Button>
											<Button
												className='size-7 border border-rose-200 bg-rose-50 p-0 text-rose-600 hover:bg-rose-100'
												onClick={() => handleRemovePegawai(originalIndex)}
												size='sm'
												title='Hapus Pegawai'
												type='button'
												variant='destructive'
											>
												<TrashIcon className='size-3.5' />
											</Button>
										</div>
									</div>
								);
							})}
						</div>
					)}
				</div>

				{deletedList.length > 0 && (
					<div className='border-t pt-4'>
						<h4 className='mb-2 flex items-center gap-1.5 text-xs font-bold tracking-wide text-rose-700 uppercase'>
							<span>Akan Dihapus dari Pengaturan ({deletedList.length})</span>
						</h4>
						<div className='space-y-2 opacity-70'>
							{deletedList.map((item) => {
								const originalIndex = members.findIndex((m) => m.id === item.id);
								return (
									<div
										className='flex items-center justify-between rounded-md border border-rose-100 bg-rose-50/20 p-3'
										key={item.id}
									>
										<div className='flex items-center gap-3'>
											<span className='text-xs font-semibold text-slate-500 line-through'>{item.nama}</span>
											<span className='text-muted-foreground text-[10px]'>NIP: {item.nip}</span>
										</div>
										<Button
											className='size-7 bg-slate-50 p-0 text-slate-600 hover:bg-slate-100'
											onClick={() => handleRestorePegawai(originalIndex)}
											size='sm'
											title='Batalkan Hapus'
											type='button'
											variant='outline'
										>
											<RotateCcwIcon className='size-3.5' />
										</Button>
									</div>
								);
							})}
						</div>
					</div>
				)}
			</div>

			<div className='bg-card form-actions'>
				<Button
					className='h-9 px-4 text-xs'
					disabled={isPending}
					onClick={onClose}
					size='sm'
					type='button'
					variant='outline'
				>
					Kembali
				</Button>
				<Button
					className='h-9 bg-blue-600 px-5 text-xs text-white hover:bg-blue-700'
					disabled={isPending}
					onClick={handleSave}
					size='sm'
					type='button'
				>
					{isPending ? 'Menyimpan...' : 'Simpan Perubahan'}
				</Button>
			</div>
		</>
	);
};
