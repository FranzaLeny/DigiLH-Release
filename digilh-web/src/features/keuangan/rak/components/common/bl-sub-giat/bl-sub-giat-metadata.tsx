import type { LaporanRakGroup } from '../../../schema';

type BlSubGiatMetadataProps = { group: LaporanRakGroup; totalPagu: number };

const formatRp = (val: number | undefined | null) => {
	if (!val) return '-';
	if (val < 0) {
		return `(${Math.abs(val).toLocaleString('id-ID')})`;
	}
	return val.toLocaleString('id-ID');
};

export const BlSubGiatMetadata = ({ group, totalPagu }: BlSubGiatMetadataProps) => {
	const firstItem = group.laporan[0];
	const subGiatName =
		group.subKegiatan ||
		(firstItem ? `${firstItem.kodeSubGiat} ${firstItem.namaSubGiat}` : group.subGiatId);

	return (
		<table>
			<tbody>
				<tr>
					<td>Urusan</td>
					<td>:</td>
					<td>{group.urusan || '-'}</td>
				</tr>
				<tr>
					<td>Bidang Urusan</td>
					<td>:</td>
					<td>{group.bidangUrusan || '-'}</td>
				</tr>
				<tr>
					<td>SKPD</td>
					<td>:</td>
					<td>{group.skpd || '-'}</td>
				</tr>
				<tr>
					<td>Unit SKPD</td>
					<td>:</td>
					<td>{group.subSkpd || group.skpd || '-'}</td>
				</tr>
				<tr>
					<td>Program</td>
					<td>:</td>
					<td>{group.program || '-'}</td>
				</tr>
				<tr>
					<td>Kegiatan</td>
					<td>:</td>
					<td>{group.kegiatan || '-'}</td>
				</tr>
				<tr>
					<td>Sub Kegiatan</td>
					<td>:</td>
					<td>{subGiatName}</td>
				</tr>
				<tr>
					<td>Nilai Anggaran</td>
					<td>:</td>
					<td>Rp{formatRp(group.nilaiAnggaran ?? totalPagu)}</td>
				</tr>
			</tbody>
		</table>
	);
};
