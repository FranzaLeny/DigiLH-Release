'use client';

import { CalendarIcon, CopyIcon, TypeIcon, UsersIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';

import { ReadonlyField } from '@/shared/components/field/readonly';
import { Button } from '@/shared/components/ui/shadcn/button';
import { PATHNAME } from '../../constants';
import type { TapdDetail } from '../../types';

type TapdViewFormProps = { data: TapdDetail; onClose?: () => void; canCopy?: boolean };

export const TapdViewForm = ({ data, onClose, canCopy }: TapdViewFormProps) => {
	const { back, push } = useRouter();

	const handleClose = () => (onClose ? onClose() : back());

	if (!data)
		return <div className='text-muted-foreground p-6 text-center'>Data tidak ditemukan</div>;

	return (
		<>
			<div className='form-content'>
				<ReadonlyField className='min-w-1/3!' icon={TypeIcon} label='Nama TAPD' value={data.nama} />
				<ReadonlyField
					className='min-w-1/3!'
					icon={CalendarIcon}
					label='Tahun Anggaran'
					value={data.tahun || '-'}
				/>

				<div className='w-full space-y-2 pt-2'>
					<h3 className='flex items-center gap-2 border-b pb-2 text-sm font-semibold'>
						<UsersIcon className='h-4 w-4' />
						Daftar Anggota TAPD
					</h3>
					<div className='overflow-hidden rounded-md border'>
						<table className='w-full text-left text-sm'>
							<thead className='bg-muted text-muted-foreground text-xs font-medium uppercase'>
								<tr>
									<th className='px-4 py-2'>No.</th>
									<th className='px-4 py-2'>NIP</th>
									<th className='px-4 py-2'>Nama Lengkap</th>
									<th className='px-4 py-2'>Jabatan</th>
								</tr>
							</thead>
							<tbody className='divide-y'>
								{(data.anggota || []).map((anggota, index) => (
									<tr className='bg-card/50 hover:bg-muted/30 transition-colors' key={anggota.id}>
										<td className='px-4 py-2.5 font-medium'>{index + 1}</td>
										<td className='px-4 py-2.5'>{anggota.nip}</td>
										<td className='px-4 py-2.5'>{anggota.nama}</td>
										<td className='px-4 py-2.5'>{anggota.jabatan}</td>
									</tr>
								))}
								{(data.anggota || []).length === 0 && (
									<tr>
										<td className='text-muted-foreground px-4 py-8 text-center' colSpan={4}>
											Belum ada anggota yang terdaftar
										</td>
									</tr>
								)}
							</tbody>
						</table>
					</div>
				</div>
			</div>
			<div className='form-actions'>
				{canCopy && (
					<Button
						className='gap-2'
						onClick={() => {
							handleClose();
							push(`${PATHNAME}/create?copyFrom=${data.id}`);
						}}
						type='button'
					>
						<CopyIcon className='h-4 w-4' />
						Salin TAPD
					</Button>
				)}
				<Button className='px-8' onClick={handleClose} type='button' variant='outline'>
					Tutup
				</Button>
			</div>
		</>
	);
};
