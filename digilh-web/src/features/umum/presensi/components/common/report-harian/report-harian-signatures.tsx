import { formatLongDate } from '@/shared/utils/date';
import { formatNip } from '@/shared/utils/nip';

type ReportHarianSignaturesProps = {
	settings: {
		showTtd: boolean;
		jabatanKepala?: string;
		namaKepala?: string;
		nipKepala?: string;
		lokasiTtd?: string;
		tanggalTtd?: string;
		jabatanPembuat?: string;
		namaPembuat?: string;
		nipPembuat?: string;
	};
};

export const ReportHarianSignatures = ({ settings }: ReportHarianSignaturesProps) => {
	if (!settings.showTtd) return null;

	return (
		<div className='grid grid-cols-2 pt-4 text-center print:break-inside-avoid'>
			<div className='flex flex-col items-center justify-between'>
				<div>
					<p>Mengetahui,</p>
					<p className='font-semibold'>{settings.jabatanKepala}</p>
				</div>
				<div className='h-[3cm]' />
				<div>
					<p className='font-bold underline'>
						{settings.namaKepala || '........................................'}
					</p>
					<p>{formatNip(settings.nipKepala, 'NIP') || '........................................'}</p>
				</div>
			</div>
			<div className='flex flex-col items-center justify-between'>
				<div>
					<p>
						{settings.lokasiTtd}, {formatLongDate(settings.tanggalTtd || '')}
					</p>
					<p className='font-semibold'>{settings.jabatanPembuat}</p>
				</div>
				<div className='h-[3cm]' />
				<div>
					<p className='font-bold underline'>
						{settings.namaPembuat || '........................................'}
					</p>
					<p>{formatNip(settings.nipPembuat, 'NIP') || '........................................'}</p>
				</div>
			</div>
		</div>
	);
};
