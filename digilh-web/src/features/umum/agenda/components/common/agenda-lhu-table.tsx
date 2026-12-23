import type { LabPengujianRow } from '@/features/layanan/lab-pengujian/types';
import { formatDate } from '@/shared/utils/date';
import { resolveNomorSuratPreview } from '@/shared/utils/format';
import { AgendaPrintHeader } from './agenda-print-header';

type AgendaLhuTableProps = {
	items: LabPengujianRow[];
	namaSkpd?: string;
	tahun: number;
	title: string;
};

export const AgendaLhuTable = ({ items, namaSkpd, tahun, title }: AgendaLhuTableProps) => {
	const showHeader = items.length === 0 || (items[0]?.nomorUrut ?? 1) === 1;

	return (
		<>
			<AgendaPrintHeader namaSkpd={namaSkpd} showHeader={showHeader} tahun={tahun} title={title} />
			<table className='print-table min-w-full table-auto border-collapse border-black/0 text-sm print:table-fixed print:border'>
				<thead className='not-print:sticky not-print:top-0 not-print:z-40'>
					<tr className='bg-muted'>
						<th className='p-2.5 text-center font-bold whitespace-nowrap print:w-[7%]'>No. Urut</th>
						<th className='p-2.5 text-center font-bold whitespace-nowrap print:w-[11%]'>Tanggal</th>
						<th className='min-w-40 p-2.5 text-left font-bold print:w-[20%] print:min-w-0'>Nomor LHU</th>
						<th className='min-w-40 p-2.5 text-left font-bold print:w-[20%] print:min-w-0'>
							Lokasi / Titik Pantau
						</th>
						<th className='min-w-32 p-2.5 text-left font-bold print:w-[14%] print:min-w-0'>
							Jenis Contoh
						</th>
						<th className='p-2.5 text-center font-bold whitespace-nowrap print:w-[12%]'>Tgl. Sampling</th>
						<th className='min-w-40 p-2.5 text-left font-bold print:w-[16%] print:min-w-0'>Kesimpulan</th>
					</tr>
				</thead>
				<tbody>
					{items.length === 0 ? (
						<tr>
							<td className='text-muted-foreground p-8 text-center' colSpan={7}>
								Tidak ada data LHU terdaftar yang ditemukan.
							</td>
						</tr>
					) : (
						items.map((item, idx) => (
							<tr className='hover:bg-muted/10 transition-colors' key={item.id}>
								<td className='p-2.5 text-center font-medium'>{item.nomorUrut ?? idx + 1}</td>
								<td className='p-2.5 text-center whitespace-nowrap'>
									{formatDate(item.tanggal, 'd MMM yyyy')}
								</td>
								<td className='p-2.5 font-medium break-all'>
									{resolveNomorSuratPreview({
										template: item.nomorTemplate,
										penomoranTemplate: item.penomoranTemplate,
										tanggal: item.tanggal,
										sifat: 'R',
										klasifikasiKode: item.klasifikasiKode,
										kode: item.penomoranKode,
										kodeSkpd: item.kodeSkpd,
										noUrut: item.nomorUrut,
										noPlaceholder: 'XXX'
									}) || (item.nomorUrut ? `#${item.nomorUrut}` : '-')}
								</td>
								<td className='p-2.5'>
									<div>{item.namaLokasi}</div>
									{item.alamatLokasi && (
										<div className='text-muted-foreground text-xs'>{item.alamatLokasi}</div>
									)}
								</td>
								<td className='p-2.5'>{item.jenisContoh}</td>
								<td className='p-2.5 text-center whitespace-nowrap'>
									{formatDate(item.tanggalSampling, 'd MMM yyyy')}
								</td>
								<td className='p-2.5'>{item.kesimpulan}</td>
							</tr>
						))
					)}
				</tbody>
				<tfoot>
					<tr>
						<td className='-z-1 -my-px h-0 border-none! p-0!' colSpan={7}></td>
					</tr>
				</tfoot>
			</table>
		</>
	);
};
