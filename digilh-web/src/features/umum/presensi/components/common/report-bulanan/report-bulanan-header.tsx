import { PreviewKopSurat } from '@/features/umum/kop-surat/components/common/preview';
import type { KopSurat } from '@/features/umum/kop-surat/types';

type ReportBulananHeaderProps = { jenis: string; periode: string; kopSurat?: KopSurat };

export const ReportBulananHeader = ({ jenis, periode, kopSurat }: ReportBulananHeaderProps) => {
	return (
		<div className='mb-4'>
			<PreviewKopSurat className='bg-background' data={kopSurat} />
			<div className='mt-4 text-center font-bold tracking-wider uppercase'>
				<div className='leading-normal font-normal tracking-normal uppercase'>
					REKAPITULASI DAFTAR HADIR {jenis}
					<br />
					{periode}
				</div>
			</div>
		</div>
	);
};
