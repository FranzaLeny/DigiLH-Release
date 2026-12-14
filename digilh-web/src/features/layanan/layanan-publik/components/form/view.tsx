'use client';

import {
	CheckCircle2Icon,
	CheckCircleIcon,
	ClockIcon,
	ExternalLinkIcon,
	FileTextIcon,
	HelpCircleIcon,
	InfoIcon,
	MapPinIcon,
	TypeIcon,
	UsersIcon
} from 'lucide-react';
import { useRouter } from 'next/navigation';

import { ReadonlyField } from '@/shared/components/field/readonly';
import { Button } from '@/shared/components/ui/shadcn/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/components/ui/shadcn/popover';
import type { LayananPublik } from '../../types';
import { LayananPublikCardPreview } from '../common/card-preview';

type ViewFormProps = { onClose?: () => void; data: LayananPublik };

export const ViewForm = ({ onClose, data }: ViewFormProps) => {
	const { back } = useRouter();
	const handleClose = () => (onClose ? onClose() : back());

	return (
		<>
			<div className='form-content'>
				<ReadonlyField icon={TypeIcon} label='Nama Layanan Publik' value={data.nama} />
				<ReadonlyField icon={InfoIcon} label='Deskripsi' value={data.deskripsi} />

				<ReadonlyField icon={UsersIcon} label='Sasaran Pemohon' value={data.sasaran || '-'} />
				<ReadonlyField icon={ClockIcon} label='Estimasi Waktu Proses' value={data.waktuProses || '-'} />
				<ReadonlyField icon={ExternalLinkIcon} label='URL Portal / Formulir' value={data.url || '-'} />

				<ReadonlyField
					className='@md:min-w-56'
					icon={FileTextIcon}
					label='Label Tombol Aksi'
					value={data.actionLabel || '-'}
				/>
				<ReadonlyField
					className='@md:min-w-56'
					icon={CheckCircleIcon}
					isStatus
					label='Status'
					value={data.status}
				/>

				<ReadonlyField
					className='@md:min-w-56'
					icon={MapPinIcon}
					label='Lokasi / Kontak Layanan'
					value={data.kontak || '-'}
				/>

				{/* Persyaratan Dokumen */}
				<div className='border-border/80 bg-muted/20 min-w-full rounded-xl border p-4'>
					<div className='text-foreground mb-3 flex items-center gap-2 text-sm font-semibold'>
						<FileTextIcon className='h-4 w-4 text-emerald-700 dark:text-emerald-400' />
						<h4>Persyaratan Dokumen & Berkas</h4>
					</div>
					{data.persyaratan && data.persyaratan.length > 0 ? (
						<ul className='space-y-2 text-xs'>
							{data.persyaratan.map((req) => (
								<li className='text-muted-foreground flex items-start gap-2' key={req}>
									<CheckCircle2Icon className='mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700 dark:text-emerald-400' />
									<span className='leading-relaxed'>{req}</span>
								</li>
							))}
						</ul>
					) : (
						<p className='text-muted-foreground text-xs italic'>Belum ada daftar persyaratan dokumen</p>
					)}
				</div>

				{/* Tahapan Prosedur */}
				<div className='border-border/80 bg-muted/20 col-span-full rounded-xl border p-4'>
					<div className='text-foreground mb-3 flex items-center gap-2 text-sm font-semibold'>
						<HelpCircleIcon className='h-4 w-4 text-emerald-700 dark:text-emerald-400' />
						<h4>Alur & Tahapan Prosedur</h4>
					</div>
					{data.prosedur && data.prosedur.length > 0 ? (
						<div className='space-y-2'>
							{data.prosedur.map((step, idx) => (
								<div
									className='border-border/60 bg-card flex items-start gap-3 rounded-lg border p-3 py-1 text-xs'
									key={step}
								>
									<span className='flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-800 text-[11px] font-bold text-white dark:bg-emerald-700'>
										{idx + 1}
									</span>
									<span className='text-muted-foreground leading-relaxed'>{step}</span>
								</div>
							))}
						</div>
					) : (
						<p className='text-muted-foreground text-xs italic'>Belum ada tahapan alur prosedur</p>
					)}
				</div>
			</div>

			<div className='form-actions'>
				<Popover>
					<PopoverTrigger render={Button}>Preview</PopoverTrigger>
					<PopoverContent className='w-sm min-w-sm'>
						<LayananPublikCardPreview data={data} />
					</PopoverContent>
				</Popover>
				<Button onClick={handleClose} type='button' variant='destructive'>
					Tutup
				</Button>
			</div>
		</>
	);
};
