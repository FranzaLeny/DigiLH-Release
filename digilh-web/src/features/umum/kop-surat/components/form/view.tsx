'use client';

import { useRouter } from 'next/navigation';

import { Button } from '@/shared/components/ui/shadcn/button';
import { STATUS_LABEL } from '@/shared/constants/status';
import type { KopSurat } from '../../types';
import { FooterSurat, PreviewKopSurat } from '../common/preview';

type ViewFormProps = { data: KopSurat; onClose?: () => void };

export const ViewForm = ({ data, onClose }: ViewFormProps) => {
	const { back } = useRouter();

	const handleClose = () => (onClose ? onClose() : back());

	const hasFooter = Boolean(
		data.bottomBaris1 ||
			data.bottomBaris2 ||
			data.bottomBaris3 ||
			data.bottomBaris4 ||
			data.bottomLogo1 ||
			data.bottomLogo2
	);

	const handlePrint = () => {
		const originalTitle = document.title;
		document.title = 'kop-surat';
		window.print();
		document.title = originalTitle;
	};

	return (
		<>
			<div className='h-fit max-w-full overflow-auto pb-4'>
				<div className='print-content-color relative mx-auto flex h-full w-[215mm] flex-1 flex-col gap-2 px-[20mm]'>
					<div>
						<PreviewKopSurat className='p-3 print:p-0' data={data} />

						<div className='text-muted-foreground flex flex-col items-center justify-center p-8 text-center print:hidden'>
							<p className='text-7xl font-bold tracking-widest uppercase'>{STATUS_LABEL[data.status]}</p>
							<p>
								Simulasi visual menggunakan rasio aspek kertas A4 portrait. Gunakan pengaturan skala 100%
								(No Scaling) saat mencetak untuk mendapatkan ukuran yang akurat sesuai dengan desain ini.
							</p>
						</div>
						{hasFooter && <FooterSurat data={data} />}
					</div>
				</div>
			</div>
			<div className='form-actions print:hidden'>
				<Button onClick={handleClose} variant='destructive'>
					Kembali
				</Button>
				<Button onClick={handlePrint} variant='default'>
					Cetak
				</Button>
			</div>
		</>
	);
};
