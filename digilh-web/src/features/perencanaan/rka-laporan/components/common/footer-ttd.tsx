import { formatLongDate } from '@/shared/utils/date';
import { formatNip } from '@/shared/utils/nip';
import { useReportSettings } from '../../hooks';
import type { LapRkaSubGiatItem } from '../../types';

type FooterTtdProps = {
	subKegiatan?: LapRkaSubGiatItem;
	rkaSkpd?: { kodeSkpd?: string; namaSkpd?: string };
	kepalaSkpd?: { nama?: string; jabatan?: string; nip?: string; pangkat?: string };
};

export const FooterTtd = ({ subKegiatan, rkaSkpd, kepalaSkpd }: FooterTtdProps) => {
	const { settings } = useReportSettings();
	const formattedDate = formatLongDate(settings.tanggalTtd) || formatLongDate(new Date());

	const hasSubUnit = !!(
		subKegiatan?.kodeSubSkpd && subKegiatan.kodeSubSkpd !== subKegiatan.kodeSkpd
	);

	const rightSignerTitle = hasSubUnit
		? `Kepala ${subKegiatan?.namaSubSkpd || 'Sub SKPD'}`
		: `Kepala ${subKegiatan?.namaSkpd || rkaSkpd?.namaSkpd || 'SKPD'}`;

	const leftSignerTitle = hasSubUnit ? `Kepala ${subKegiatan?.namaSkpd || 'SKPD'}` : null;

	const signerCity = settings.lokasiTtd?.trim() || 'Lewoleba';
	const signerTitle = settings.jabatanKepalaSkpd?.trim() || kepalaSkpd?.jabatan || rightSignerTitle;
	const signerName =
		settings.namaKepalaSkpd?.trim() ||
		kepalaSkpd?.nama?.trim() ||
		'....................................................................................';
	const signerNip =
		settings.nipKepalaSkpd?.trim() ||
		kepalaSkpd?.nip?.trim() ||
		'.....................................................................';
	const namaDaerah = settings.namaDaerah;

	return (
		<div className='w-full break-inside-avoid align-top font-normal'>
			<div className='flex w-full grid-cols-2 gap-4'>
				<div className='w-full pl-6 text-left'>
					{leftSignerTitle && (
						<div className='flex h-full flex-col justify-between'>
							<div>
								<p className='font-semibold'>Mengetahui,</p>
								<p className='font-semibold uppercase'>{leftSignerTitle}</p>
							</div>
							<div>
								<p className='font-bold underline'>
									....................................................................................
								</p>
								<p>NIP .....................................................................</p>
							</div>
						</div>
					)}
				</div>

				<div className='mx-auto pr-4 pl-24 text-center'>
					<div>
						<div>
							<p className='font-normal whitespace-nowrap'>
								{signerCity}, {formattedDate}
							</p>
							<p className='font-semibold'>
								{signerTitle} {namaDaerah}
							</p>
						</div>
						<div className='min-h-[20mm]' />
						<div className='whitespace-nowrap'>
							<p className='font-bold underline'>{signerName}</p>
							<p>{formatNip(signerNip, 'NIP')}</p>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};
