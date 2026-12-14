import { useReportSettings } from '@/features/perencanaan/rka-laporan/hooks';

type BlSkpdFormulirHeaderProps = { namaSkpd: string; tahun: number };

export const BlSkpdFormulirHeader = ({ namaSkpd, tahun }: BlSkpdFormulirHeaderProps) => {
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
						<p>{namaSkpd}</p>
					</td>
				</tr>
			</tbody>
		</table>
	);
};
