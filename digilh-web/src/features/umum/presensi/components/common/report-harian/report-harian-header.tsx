import { PreviewKopSurat } from '@/features/umum/kop-surat/components/common/preview';
import type { KopSurat } from '@/features/umum/kop-surat/types';
import type { ReportPresensiPengaturan } from '../../../types';

type ReportHarianHeaderProps = {
	jenis: string;
	tanggalStr: string;
	namaSkpd: string;
	pengaturan?: ReportPresensiPengaturan;
	tanggal?: string;
	kopSurat?: KopSurat;
};

export const ReportHarianHeader = ({
	jenis,
	tanggalStr,
	namaSkpd: _namaSkpd,
	pengaturan: _pengaturan,
	tanggal: _tanggal,
	kopSurat
}: ReportHarianHeaderProps) => {
	return (
		<div className='text-center font-bold tracking-wider uppercase'>
			<PreviewKopSurat className='bg-transparent' data={kopSurat} />
			<div className='flex flex-col items-center justify-center py-2 text-center'>
				<h2 className='font-bold uppercase'>DAFTAR HADIR {jenis}</h2>
				<h3 className='font-semibold uppercase'>TANGGAL: {tanggalStr}</h3>
			</div>
		</div>
	);
};
