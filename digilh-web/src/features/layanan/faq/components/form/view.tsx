'use client';

import {
	CalendarIcon,
	CheckCircleIcon,
	FileTextIcon,
	FolderIcon,
	HashIcon,
	HelpCircleIcon
} from 'lucide-react';
import { useRouter } from 'next/navigation';

import { ReadonlyField } from '@/shared/components/field/readonly';
import { Button } from '@/shared/components/ui/shadcn/button';
import type { FaqDetail } from '../../types';
import { FaqAccordionPreview } from '../common/accordion-preview';

type ViewFormProps = { onClose?: () => void; data: FaqDetail };

export const ViewForm = ({ onClose, data }: ViewFormProps) => {
	const { back } = useRouter();

	const handleClose = () => (onClose ? onClose() : back());

	return (
		<>
			<div className='flex flex-col gap-6 lg:grid lg:grid-cols-[1fr_360px]'>
				<div className='form-content'>
					<ReadonlyField
						className='@md:min-w-0'
						icon={FolderIcon}
						label='Kategori'
						value={data.kategori || 'Umum'}
					/>
					<ReadonlyField
						className='@md:min-w-0'
						icon={CheckCircleIcon}
						isStatus
						label='Status'
						value={data.status}
					/>
					<ReadonlyField icon={HelpCircleIcon} label='Pertanyaan FAQ' value={data.pertanyaan} />
					<ReadonlyField icon={FileTextIcon} label='Jawaban Pertanyaan' value={data.jawaban} />
					<ReadonlyField
						className='@md:min-w-0'
						icon={HashIcon}
						label='Nomor Urutan'
						value={data.urutan?.toString() ?? '0'}
					/>
					<ReadonlyField
						className='@md:min-w-0'
						icon={CalendarIcon}
						label='Terakhir Diperbarui'
						value={data.updatedAt ? new Date(data.updatedAt).toLocaleString('id-ID') : '-'}
					/>
				</div>

				<div className='hidden flex-col gap-3 lg:flex'>
					<h4 className='text-muted-foreground text-xs font-semibold tracking-wider uppercase'>
						Pratinjau Landing Page
					</h4>
					<FaqAccordionPreview data={data} />
				</div>
			</div>
			<div className='form-actions'>
				<Button onClick={handleClose} type='button' variant='outline'>
					Tutup
				</Button>
			</div>
		</>
	);
};
