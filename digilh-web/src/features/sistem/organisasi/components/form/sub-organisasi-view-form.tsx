'use client';

import { useRouter } from 'next/navigation';

import { Badge } from '@/shared/components/ui/shadcn/badge';
import { Button } from '@/shared/components/ui/shadcn/button';
import type { SubOrganisasiRow } from '../../types';

export const SubOrganisasiViewContent = ({
	data,
	onClose
}: {
	data: SubOrganisasiRow;
	onClose?: () => void;
}) => {
	const { back } = useRouter();
	const handleClose = () => (onClose ? onClose() : back());

	return (
		<>
			<div className='form-content *:min-w-full'>
				<div>
					<span className='text-muted-foreground text-xs font-semibold tracking-wider uppercase'>
						Nama Bidang
					</span>
					<h3 className='text-foreground text-lg font-bold'>{data.nama}</h3>
				</div>

				<div className='grid gap-4 sm:grid-cols-2'>
					<div>
						<span className='text-muted-foreground text-xs font-semibold tracking-wider uppercase'>
							Kepala Bidang / Pejabat
						</span>
						<p className='text-foreground mt-0.5 text-sm'>{data.namaKepala || '-'}</p>
					</div>
					<div>
						<span className='text-muted-foreground text-xs font-semibold tracking-wider uppercase'>
							Nomor Urutan
						</span>
						<div className='mt-0.5'>
							<Badge variant='outline'>{data.urutan ?? 0}</Badge>
						</div>
					</div>
				</div>

				{data.tugas && (
					<div>
						<span className='text-muted-foreground text-xs font-semibold tracking-wider uppercase'>
							Tugas Pokok
						</span>
						<p className='text-foreground/90 mt-1 text-sm leading-relaxed'>{data.tugas}</p>
					</div>
				)}

				{data.fungsi && data.fungsi.length > 0 && (
					<div>
						<span className='text-muted-foreground text-xs font-semibold tracking-wider uppercase'>
							Rincian Fungsi
						</span>
						<ul className='mt-2 space-y-1.5'>
							{data.fungsi.map((f, idx) => (
								<li
									className='border-border/70 bg-card text-foreground/90 flex items-start gap-2 rounded-md border p-2 text-xs'
									key={`${f}-${idx}`}
								>
									<span className='font-semibold text-emerald-800 dark:text-emerald-400'>{idx + 1}.</span>
									<span>{f}</span>
								</li>
							))}
						</ul>
					</div>
				)}
			</div>

			<div className='form-actions p-4'>
				<Button onClick={handleClose} type='button' variant='outline'>
					Tutup
				</Button>
			</div>
		</>
	);
};
