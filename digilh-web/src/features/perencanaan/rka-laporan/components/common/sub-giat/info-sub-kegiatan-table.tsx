import { cn } from '@/shared/utils/css';
import { formatCurrency } from '@/shared/utils/number';
import type { LapRkaSubGiatItem } from '../../../types';
import { formatExecutionTime } from '../../../utils';
import { TableRowInfo } from './table-row-info';

type InfoSubKegiatanTableProps = { subKegiatan: LapRkaSubGiatItem };

export const InfoSubKegiatanTable = ({ subKegiatan }: InfoSubKegiatanTableProps) => {
	const sumberDana = subKegiatan.dana?.map((d) => {
		const isMismatch = d.paguRinci !== d.pagu;
		return (
			<div className='p-0!' key={d.id}>
				{d.nama || '-'}{' '}
				<span className={cn('font-bold print:hidden', isMismatch && 'text-destructive')}>
					(Pagu: {formatCurrency(d.pagu || 0)} Rincian: {formatCurrency(d.paguRinci || 0)})
				</span>
			</div>
		);
	});

	const waktuPelaksanaan = formatExecutionTime(subKegiatan.waktuAwal, subKegiatan.waktuAkhir);
	const kelompokSasaran = subKegiatan.sasaran || '';
	const namaSubKegiatan = `${subKegiatan.kodeSubGiat} - ${subKegiatan.namaSubGiat}`;

	const lokasi = subKegiatan.lokasi?.map((l) => (
		<div className='p-0!' key={l}>
			{l}
		</div>
	));
	const keluaran = subKegiatan.output?.length
		? subKegiatan.output.map((o) => (
				<div className='p-0!' key={o.id}>
					{o.tolakUkur}
				</div>
			))
		: '-';

	const keterangan =
		subKegiatan.tag?.map((t) => (
			<div className='p-0!' key={t.id}>
				{t.tag}
			</div>
		)) || '-';

	return (
		<table className='table-print'>
			<tbody>
				<TableRowInfo label='Sub Kegiatan' value={namaSubKegiatan} />
				<TableRowInfo label='Sumber Pendanaan' value={sumberDana} />
				<TableRowInfo label='Lokasi' value={lokasi} />
				<TableRowInfo label='Keluaran Sub Kegiatan' value={keluaran} />
				<TableRowInfo label='Waktu Pelaksanaan' value={waktuPelaksanaan} />
				<TableRowInfo label='Kelompok Sasaran' value={kelompokSasaran} />
				<TableRowInfo label='Keterangan' value={keterangan} />
			</tbody>
		</table>
	);
};
