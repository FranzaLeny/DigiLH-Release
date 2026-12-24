'use client';

import {
	CalendarIcon,
	CheckCircleIcon,
	DownloadIcon,
	FileTextIcon,
	HashIcon,
	LinkIcon,
	StarIcon,
	TypeIcon
} from 'lucide-react';
import { useRouter } from 'next/navigation';

import { ReadonlyField } from '@/shared/components/field/readonly';
import { Button } from '@/shared/components/ui/shadcn/button';
import type { DokumenPublikDetail } from '../../types';

type ViewFormProps = { onClose?: () => void; data: DokumenPublikDetail };

export const ViewForm = ({ onClose, data }: ViewFormProps) => {
	const { back } = useRouter();

	const handleClose = () => (onClose ? onClose() : back());

	return (
		<>
			<div className='form-content'>
				<ReadonlyField
					className='@md:min-w-0'
					icon={FileTextIcon}
					label='Kategori'
					value={data.kategori?.nama || '-'}
				/>
				<ReadonlyField
					className='@md:min-w-0'
					icon={CheckCircleIcon}
					isStatus
					label='Status'
					value={data.status}
				/>
				<ReadonlyField icon={TypeIcon} label='Judul Dokumen' value={data.judul} />
				<ReadonlyField
					className='@md:min-w-0'
					icon={HashIcon}
					label='Nomor Dokumen'
					value={data.nomorDokumen || '-'}
				/>
				<ReadonlyField className='@md:min-w-0' icon={CalendarIcon} label='Tahun' value={data.tahun} />
				<ReadonlyField
					className='@md:min-w-0'
					icon={FileTextIcon}
					label='Tipe & Ukuran File'
					value={
						[data.fileTipe?.toUpperCase(), data.fileUkuran ? `(${data.fileUkuran})` : null]
							.filter(Boolean)
							.join(' ') || '-'
					}
				/>
				<ReadonlyField
					className='@md:min-w-0'
					icon={DownloadIcon}
					label='Total Unduhan'
					value={`${data.downloadCount} kali`}
				/>
				<ReadonlyField
					className='@md:min-w-0'
					icon={StarIcon}
					label='Unggulan'
					value={data.apakahUnggulan ? 'Ya' : 'Tidak'}
				/>
				<ReadonlyField icon={FileTextIcon} label='Deskripsi' value={data.deskripsi || '-'} />
				<ReadonlyField icon={LinkIcon} label='URL File' value={data.fileUrl} />
			</div>
			<div className='form-actions'>
				<Button onClick={handleClose} type='button' variant='outline'>
					Tutup
				</Button>
			</div>
		</>
	);
};
