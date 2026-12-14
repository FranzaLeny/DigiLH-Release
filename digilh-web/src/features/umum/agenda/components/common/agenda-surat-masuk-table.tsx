import { SIFAT_SURAT } from '@/features/umum/surat-masuk/constants';
import { formatLongDate } from '@/shared/utils/date';
import { formatNip } from '@/shared/utils/nip';
import type { SuratMasukAgendaItem } from '../../types';
import { AgendaPrintHeader } from './agenda-print-header';

type AgendaSuratMasukTableProps = {
	items: SuratMasukAgendaItem[];
	namaSkpd?: string;
	tahun: number;
	title: string;
};

const getSifatLabel = (value: string) =>
	SIFAT_SURAT.find((item) => item.value === value)?.label ?? value;

export const AgendaSuratMasukTable = ({
	items,
	namaSkpd,
	tahun,
	title
}: AgendaSuratMasukTableProps) => {
	const showHeader = items.length === 0 || items[0]?.noUrut === 1;

	return (
		<>
			<AgendaPrintHeader namaSkpd={namaSkpd} showHeader={showHeader} tahun={tahun} title={title} />
			<table className='print-table min-w-full table-auto border-collapse border-black/0 text-sm print:table-fixed print:border'>
				<thead className='not-print:sticky not-print:top-0 not-print:z-40'>
					<tr className='bg-muted'>
						<th className='p-2 text-center font-bold print:w-[5%]'>No. Urut</th>
						<th className='p-2 text-center font-bold print:w-[7%]'>No. Berkas</th>
						<th className='min-w-36 p-2 text-left font-bold print:w-[13%] print:min-w-0'>Pengirim</th>
						<th className='p-2 text-center font-bold print:w-[9%]'>Tgl. Surat</th>
						<th className='min-w-32 p-2 text-left font-bold print:w-[12%] print:min-w-0'>No. Surat</th>
						<th className='min-w-44 p-2 text-left font-bold print:w-[18%] print:min-w-0'>Perihal</th>
						<th className='p-2 text-left font-bold print:w-[7%]'>No. Petunjuk</th>
						<th className='p-2 text-left font-bold print:w-[7%]'>No. Paket</th>
						<th className='p-2 text-center font-bold print:w-[6%]'>Sifat</th>
						<th className='p-2 text-center font-bold print:w-[9%]'>Tgl. Terima</th>
						<th className='min-w-40 p-2 text-left font-bold print:w-[13%] print:min-w-0'>Penerima</th>
						<th className='min-w-32 p-2 text-left font-bold print:hidden'>Penomoran</th>
					</tr>
				</thead>
				<tbody>
					{items.length === 0 ? (
						<tr>
							<td className='text-muted-foreground p-8 text-center' colSpan={12}>
								Tidak ada data surat masuk terkunci yang ditemukan.
							</td>
						</tr>
					) : (
						items.map((item) => (
							<tr className='hover:bg-muted/10 transition-colors' key={item.id}>
								<td className='p-2 text-center font-medium'>{item.noUrut}</td>
								<td className='p-2 text-center'>{item.noBerkas || '-'}</td>
								<td className='p-2'>{item.pengirim}</td>
								<td className='p-2 text-center'>{formatLongDate(item.tanggalSurat)}</td>
								<td className='p-2 font-medium break-all'>{item.noSurat}</td>
								<td className='p-2'>{item.perihal}</td>
								<td className='p-2'>{item.noPetunjuk || '-'}</td>
								<td className='p-2'>{item.noPaket || '-'}</td>
								<td className='p-2 text-center'>{getSifatLabel(item.sifat)}</td>
								<td className='p-2 text-center'>{formatLongDate(item.tanggalTerima)}</td>
								<td className='p-2'>
									<div className='font-medium'>{item.namaPenerima}</div>
									{item.pangkatPenerima && (
										<div className='text-muted-foreground text-xs print:text-black'>
											{item.pangkatPenerima}
										</div>
									)}
									{item.nipPenerima && (
										<div className='text-muted-foreground text-xs print:text-black'>
											{formatNip(item.nipPenerima, 'NIP')}
										</div>
									)}
								</td>
								<td className='p-2 print:hidden'>{item.namaPenomoran}</td>
							</tr>
						))
					)}
				</tbody>
				<tfoot>
					<tr>
						<td className='-z-1 -my-px h-0 border-none! p-0!' colSpan={12}></td>
					</tr>
				</tfoot>
			</table>
		</>
	);
};
