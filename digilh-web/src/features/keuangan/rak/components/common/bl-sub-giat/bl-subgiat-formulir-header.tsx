import { useReportSettings } from '@/features/perencanaan/rka-laporan/hooks';

type RakFormulirHeaderProps = { tahun: number; docTitle?: string };

export const RakFormulirHeader = ({ tahun, docTitle = 'BELANJA' }: RakFormulirHeaderProps) => {
	const { settings } = useReportSettings();
	const namaDaerah = settings?.namaDaerah || 'Kabupaten Lembata';

	return (
		<table className='table-print text-center font-bold uppercase'>
			<tbody>
				<tr>
					<td>
						<h2>RENCANA ANGGARAN KAS</h2>
						<h3>SATUAN KERJA PERANGKAT DAERAH</h3>
						<p>
							Pemerintahan {namaDaerah} Tahun Anggaran {tahun}
						</p>
					</td>
					<td>
						<p>FORMULIR</p>
						<p>RAK {docTitle}</p>
					</td>
				</tr>
			</tbody>
		</table>
	);
};
