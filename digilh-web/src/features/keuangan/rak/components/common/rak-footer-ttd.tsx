import { useReportSettings } from '@/features/perencanaan/rka-laporan/hooks';
import { formatLongDate } from '@/shared/utils/date';
import { formatNip } from '@/shared/utils/nip';

export const RakFooterTtd = () => {
	const { settings } = useReportSettings();

	const formattedDate = formatLongDate(settings?.tanggalTtd) || formatLongDate(new Date());

	const signerCity = settings?.lokasiTtd || 'Lewoleba';
	const signerTitle = settings?.jabatanKepalaSkpd || 'Kepala Dinas Lingkungan Hidup';
	const signerName = settings?.namaKepalaSkpd || 'Christianus Rimbaraya, SE, MM';
	const signerNip = settings?.nipKepalaSkpd || '197911162006041007';

	return (
		<div className='flex break-inside-avoid justify-end pt-8'>
			<div className='min-w-72 text-center'>
				<div>
					{signerCity}, {formattedDate}
				</div>
				<div className='font-bold uppercase'>{signerTitle}</div>
				<br />
				<br />
				<br />
				<div className='font-bold underline'>{signerName}</div>
				<div>{formatNip(signerNip, 'NIP')}</div>
			</div>
		</div>
	);
};
