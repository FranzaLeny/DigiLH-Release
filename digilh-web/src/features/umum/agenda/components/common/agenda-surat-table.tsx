import { formatDate } from '@/shared/utils/date';
import type { SuratKeluarAgendaItem } from '../../types';
import { AgendaPrintHeader } from './agenda-print-header';

type AgendaSuratTableProps = {
	kategori: 'SURAT-KELUAR' | 'SURAT-KEPUTUSAN';
	items: SuratKeluarAgendaItem[];
	namaSkpd?: string;
	tahun: number;
	title: string;
};

const renderAlamatPenerima = (id: string, alamatPenerima: string[]) => {
	if (alamatPenerima.length === 0) {
		return <span className='text-muted-foreground italic'>-</span>;
	}
	if (alamatPenerima.length === 1) {
		return <span>{alamatPenerima[0]}</span>;
	}
	return (
		<ol className='list-outside list-decimal space-y-1 pl-4'>
			{alamatPenerima.map((penerima, idx) => (
				<li key={`${id}-tujuan-${idx}`}>{penerima}</li>
			))}
		</ol>
	);
};

export const AgendaSuratTable = ({
	kategori,
	items,
	namaSkpd,
	tahun,
	title
}: AgendaSuratTableProps) => {
	const showHeader = items.length === 0 || items[0]?.nomorBerkas === 1;
	const isSk = kategori === 'SURAT-KEPUTUSAN';

	return (
		<>
			<AgendaPrintHeader namaSkpd={namaSkpd} showHeader={showHeader} tahun={tahun} title={title} />
			<table className='print-table min-w-full table-auto border-collapse border-black/0 text-sm print:table-fixed print:border'>
				<thead className='not-print:sticky not-print:top-0 not-print:z-40'>
					<tr className='bg-muted'>
						<th className='p-2.5 text-center font-bold whitespace-nowrap print:w-[7%]'>No. Urut</th>
						<th
							className={`p-2.5 text-center font-bold whitespace-nowrap ${isSk ? 'print:w-[10%]' : 'print:w-[9%]'}`}
						>
							No. Berkas
						</th>
						{!isSk && (
							<th className='min-w-44 p-2.5 text-left font-bold print:w-[22%] print:min-w-0'>
								Alamat Penerima
							</th>
						)}
						<th
							className={`p-2.5 text-center font-bold whitespace-nowrap ${isSk ? 'print:w-[13%]' : 'print:w-[11%]'}`}
						>
							Tanggal
						</th>
						<th
							className={`min-w-48 p-2.5 text-left font-bold print:min-w-0 ${isSk ? 'print:w-[35%]' : 'print:w-[24%]'}`}
						>
							{isSk ? 'Tentang / Perihal' : 'Perihal'}
						</th>
						<th className={`p-2.5 text-left font-bold ${isSk ? 'print:w-[15%]' : 'print:w-[11%]'}`}>
							No. Petunjuk
						</th>
						<th
							className={`min-w-40 p-2.5 text-left font-bold print:min-w-0 ${isSk ? 'print:w-[20%]' : 'print:w-[16%]'}`}
						>
							Nomor
						</th>
						<th className='min-w-40 p-2.5 text-left font-bold print:hidden'>Keterangan</th>
					</tr>
				</thead>
				<tbody>
					{items.length === 0 ? (
						<tr>
							<td className='text-muted-foreground p-8 text-center' colSpan={isSk ? 7 : 8}>
								Tidak ada data surat terdaftar yang ditemukan.
							</td>
						</tr>
					) : (
						items.map((item) => (
							<tr className='hover:bg-muted/10 transition-colors' key={item.id}>
								<td className='p-2.5 text-center font-medium'>{item.nomorUrut}</td>
								<td className='p-2.5 text-center whitespace-nowrap'>{item.nomorBerkas ?? '-'}</td>
								{!isSk && <td className='p-2.5'>{renderAlamatPenerima(item.id, item.alamatPenerima)}</td>}
								<td className='p-2.5 text-center whitespace-nowrap'>
									{formatDate(item.tanggal, 'd MMM yyyy')}
								</td>
								<td className='p-2.5'>{item.perihal}</td>
								<td className='p-2.5'>{item.nomorPetunjuk || ''}</td>
								<td className='p-2.5 font-medium break-all'>{item.nomor}</td>
								<td className='p-2.5 print:hidden'>{item.namaPenomoran}</td>
							</tr>
						))
					)}
				</tbody>
				<tfoot>
					<tr>
						<td className='-z-1 -my-px h-0 border-none! p-0!' colSpan={isSk ? 7 : 8}></td>
					</tr>
				</tfoot>
			</table>
		</>
	);
};
