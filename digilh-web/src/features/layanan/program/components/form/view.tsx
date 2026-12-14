'use client';

import {
	ActivityIcon,
	CheckCircleIcon,
	GlobeIcon,
	ImageIcon,
	LayersIcon,
	MapPinIcon,
	SparklesIcon,
	TypeIcon
} from 'lucide-react';
import { useRouter } from 'next/navigation';

import { ReadonlyAuthorField, ReadonlyField } from '@/shared/components/field/readonly';
import { Button } from '@/shared/components/ui/shadcn/button';
import type { Program } from '../../types';
import { ProgramCard } from '../common/program-card';

type ViewFormProps = { onClose?: () => void; data: Program };

export const ViewForm = ({ onClose, data }: ViewFormProps) => {
	const { back } = useRouter();
	const handleClose = () => (onClose ? onClose() : back());

	return (
		<>
			<div className='form-content'>
				<div className='mb-2'>
					<h4 className='text-muted-foreground mb-2 text-xs font-semibold tracking-wider uppercase'>
						Preview Kartu Program
					</h4>
					<ProgramCard program={data} />
				</div>

				<ReadonlyField icon={TypeIcon} label='Judul Program' value={data?.judul} />
				<ReadonlyField
					className='@md:min-w-3xs'
					icon={LayersIcon}
					label='Kategori'
					value={data?.kategori}
				/>
				<ReadonlyField
					className='@md:min-w-3xs'
					icon={SparklesIcon}
					label='Pencapaian / Highlight'
					value={data?.highlight}
				/>
				<ReadonlyField
					className='@md:min-w-3xs'
					icon={CheckCircleIcon}
					isStatus
					label='Status Publikasi'
					value={data?.status}
				/>
				<ReadonlyField
					className='@md:min-w-3xs'
					icon={MapPinIcon}
					label='Target Wilayah'
					value={data?.targetWilayah || '-'}
				/>
				<ReadonlyField
					className='@md:min-w-3xs'
					icon={ActivityIcon}
					label='Urutan Tampilan'
					value={String(data?.urutan ?? 0)}
				/>
				<ReadonlyField className='@md:min-w-3xs' icon={GlobeIcon} label='Slug URL' value={data?.slug} />
				<ReadonlyField
					className='@md:min-w-3xs'
					icon={ImageIcon}
					label='URL Gambar Sampul'
					value={data?.gambarSampul}
				/>
				<ReadonlyField label='Ringkasan' value={data?.ringkasan} />
				{data?.deskripsi && <ReadonlyField label='Deskripsi Lengkap' value={data?.deskripsi} />}

				{data?.createdByUser && (
					<ReadonlyAuthorField
						ceratedByUser={data.createdByUser}
						createdAt={data.createdAt}
						updatedAt={data.updatedAt}
						updatedByUser={data.updatedByUser}
					/>
				)}
			</div>
			<div className='form-actions'>
				<Button onClick={handleClose} variant='destructive'>
					Kembali
				</Button>
			</div>
		</>
	);
};
