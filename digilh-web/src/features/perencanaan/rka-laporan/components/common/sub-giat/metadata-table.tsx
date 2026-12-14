import { formatCurrency } from '@/shared/utils/number';
import type { LapRkaSubGiatItem } from '../../../types';
import { TableRowInfo } from './table-row-info';

type MetadataTableProps = { subKegiatan: LapRkaSubGiatItem };

export const MetadataTable = ({ subKegiatan }: MetadataTableProps) => {
	const currentYear = subKegiatan.tahun;

	const formatLabelValue = (label: string, code?: string | null, name?: string | null) => {
		const formattedValue = code && name ? `${code} ${name}` : name || code || '-';
		return { label, value: formattedValue };
	};

	const rows = [
		formatLabelValue('Urusan Pemerintahan', subKegiatan.kodeUrusan, subKegiatan.namaUrusan),
		formatLabelValue('Bidang Urusan', subKegiatan.kodeBidur, subKegiatan.namaBidur),
		formatLabelValue('Unit Organisasi', subKegiatan.kodeSkpd, subKegiatan.namaSkpd),
		formatLabelValue(
			'Sub Unit Organisasi',
			subKegiatan.kodeSubSkpd || subKegiatan.kodeSkpd,
			subKegiatan.namaSubSkpd || subKegiatan.namaSkpd
		),
		formatLabelValue('Program', subKegiatan.kodeProgram, subKegiatan.namaProgram),
		formatLabelValue('Kegiatan', subKegiatan.kodeGiat, subKegiatan.namaGiat)
	];

	return (
		<table className='table-print'>
			<tbody>
				{rows.map((row, idx) => (
					<TableRowInfo key={idx} label={row.label} value={row.value} />
				))}
				<TableRowInfo
					label={`Alokasi ${currentYear - 1}`}
					value={formatCurrency(subKegiatan.paguNLalu)}
				/>
				<TableRowInfo label={`Alokasi ${currentYear}`} value={formatCurrency(subKegiatan.pagu)} />
				<TableRowInfo
					label={`Alokasi ${currentYear + 1}`}
					value={formatCurrency(subKegiatan.paguNDepan)}
				/>
			</tbody>
		</table>
	);
};
