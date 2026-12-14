'use client';

import {
	ActivityIcon,
	BarChart3Icon,
	CalendarIcon,
	CheckCircleIcon,
	DatabaseIcon,
	HashIcon,
	PaletteIcon,
	TargetIcon,
	TypeIcon
} from 'lucide-react';
import { useRouter } from 'next/navigation';

import { ReadonlyAuthorField, ReadonlyField } from '@/shared/components/field/readonly';
import { Button } from '@/shared/components/ui/shadcn/button';
import type { Kinerja } from '../../types';
import { IndicatorCard } from '../common/indicator-card';

type ViewFormProps = { onClose?: () => void; data: Kinerja };

export const ViewForm = ({ onClose, data }: ViewFormProps) => {
	const { back } = useRouter();
	const handleClose = () => (onClose ? onClose() : back());

	return (
		<>
			<div className='form-content'>
				<div className='mb-2'>
					<h4 className='text-muted-foreground mb-2 text-xs font-semibold tracking-wider uppercase'>
						Preview Kartu Indikator
					</h4>
					<IndicatorCard indicator={data} />
				</div>

				<ReadonlyField
					className='@md:min-w-3xs'
					icon={HashIcon}
					label='Kode Indikator'
					value={data?.kode}
				/>
				<ReadonlyField
					className='@md:min-w-3xs'
					icon={CheckCircleIcon}
					isStatus
					label='Status Publikasi'
					value={data?.status}
				/>
				<ReadonlyField icon={TypeIcon} label='Judul Indikator' value={data?.judul} />
				<ReadonlyField
					className='@md:min-w-3xs'
					icon={BarChart3Icon}
					label='Nilai / Skor'
					value={`${data?.nilai ?? ''} ${data?.satuan ?? ''}`}
				/>
				<ReadonlyField
					className='@md:min-w-3xs'
					icon={PaletteIcon}
					label='Status Label & Warna'
					value={`${data?.statusLabel ?? ''} (${data?.statusColor ?? ''})`}
				/>
				<ReadonlyField
					className='@md:min-w-3xs'
					icon={TargetIcon}
					label='Target Nilai'
					value={data?.targetNilai || '-'}
				/>
				<ReadonlyField
					className='@md:min-w-3xs'
					icon={CalendarIcon}
					label='Periode Data'
					value={data?.periode}
				/>
				<ReadonlyField
					className='@md:min-w-3xs'
					icon={DatabaseIcon}
					label='Sumber Data'
					value={data?.sumberData || '-'}
				/>
				<ReadonlyField
					className='@md:min-w-3xs'
					icon={ActivityIcon}
					label='Urutan Tampilan'
					value={String(data?.urutan ?? 0)}
				/>
				<ReadonlyField label='Deskripsi' value={data?.deskripsi} />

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
