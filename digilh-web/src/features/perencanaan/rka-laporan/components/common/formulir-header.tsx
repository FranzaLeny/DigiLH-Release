import { useReportSettings } from '../../hooks';
import type { LapRkaSubGiatItem } from '../../types';

type FormulirHeaderProps = {
	isJadwalPerubahan: boolean;

	subKegiatan?: LapRkaSubGiatItem;
	tahun?: number;
	docTitle?: string;
};

export const FormulirHeader = ({
	isJadwalPerubahan,

	subKegiatan,
	tahun,
	docTitle = 'RINCIAN BELANJA'
}: FormulirHeaderProps) => {
	const { settings } = useReportSettings();
	const docCode = isJadwalPerubahan ? 'RKAP' : 'RKA';
	const titleName = isJadwalPerubahan
		? 'RENCANA KERJA DAN ANGGARAN PERUBAHAN'
		: 'RENCANA KERJA DAN ANGGARAN';

	const activeTahun = tahun ?? subKegiatan?.tahun ?? new Date().getFullYear();

	return (
		<table className='table-print text-center font-bold uppercase'>
			<tbody>
				<tr>
					<td>
						{titleName}
						<br />
						SATUAN KERJA PERANGKAT DAERAH
						<br />
						{settings.namaDaerah || 'KABUPATEN LEMBATA'} TAHUN ANGGARAN {activeTahun}
					</td>
					<td className='w-56'>
						FORMULIR
						<br />
						{docCode}-{docTitle}
						<br />
						SKPD
					</td>
				</tr>
			</tbody>
		</table>
	);
};
