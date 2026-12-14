import type { PerjalananDinasRegisterEntry } from '@/features/umum/perjalanan-dinas/types';
import { formatDate, formatRange } from '@/shared/utils/date';
import { AgendaPrintHeader } from './agenda-print-header';

type AgendaPerjalananDinasTableProps = {
	items: PerjalananDinasRegisterEntry[];
	namaSkpd?: string;
	tahun: number;
	title: string;
};

export const AgendaPerjalananDinasTable = ({
	items,
	namaSkpd,
	tahun,
	title
}: AgendaPerjalananDinasTableProps) => {
	const showHeader = items.length === 0 || items[0]?.nomorUrut === 1;

	return (
		<>
			<AgendaPrintHeader namaSkpd={namaSkpd} showHeader={showHeader} tahun={tahun} title={title} />
			<table className='print-table min-w-full table-auto border-collapse border-black/0 text-sm print:table-fixed print:border'>
				<thead className='not-print:sticky not-print:top-0 not-print:z-40'>
					<tr className='bg-muted'>
						<th className='p-2.5 text-center font-bold whitespace-nowrap print:w-[6%]'>No.</th>
						<th className='p-2.5 text-center font-bold whitespace-nowrap print:w-[10%]'>Tanggal</th>
						<th className='min-w-36 p-2.5 text-left font-bold print:w-[18%] print:min-w-0'>
							Nomor ST / SPD
						</th>
						<th className='min-w-40 p-2.5 text-left font-bold print:w-[22%] print:min-w-0'>
							Nama Pegawai / Pelaksana
						</th>
						<th className='min-w-36 p-2.5 text-left font-bold print:w-[14%] print:min-w-0'>Tujuan</th>
						<th className='min-w-40 p-2.5 text-left font-bold print:w-[18%] print:min-w-0'>
							Maksud / Penugasan
						</th>
						<th className='min-w-24 p-2.5 text-center font-bold print:w-[12%] print:min-w-0'>
							Tgl. Pelaksanaan
						</th>
					</tr>
				</thead>
				<tbody>
					{items.length === 0 ? (
						<tr>
							<td className='text-muted-foreground p-8 text-center' colSpan={7}>
								Tidak ada data perjalanan dinas terdaftar yang ditemukan.
							</td>
						</tr>
					) : (
						items.map((item) => (
							<tr className='hover:bg-muted/10 transition-colors' key={item.id}>
								<td className='p-2.5 text-center font-medium'>{item.nomorUrut}</td>
								<td className='p-2.5 text-center whitespace-nowrap'>
									{formatDate(item.tanggalSt || item.tanggalSpd, 'd MMM yyyy')}
								</td>
								<td className='p-2.5 break-all'>
									{item.nomorSt && <div>{item.nomorSt}</div>}
									{item.nomorSpd && <div>{item.nomorSpd}</div>}
								</td>
								<td className='p-2.5 pl-4!'>
									{item.pelaksana.length === 0 ? (
										<span className='text-muted-foreground italic'>Tidak ada pelaksana</span>
									) : (
										<ol className='list-outside list-decimal space-y-1'>
											{item.pelaksana.map((p, idx) => (
												<li key={`${item.id}-${p.nip || idx}`}>
													<span className='whitespace-pre-wrap'>
														{p.nama} {Boolean(p.nip) && <span>({p.nip})</span>}
													</span>
												</li>
											))}
										</ol>
									)}
								</td>
								<td className='p-2.5'>{item.tujuan}</td>
								<td className='p-2.5'>{item.maksud}</td>
								<td className='p-2.5 text-center font-medium'>
									{formatRange({ startDate: item.tanggalBerangkat, endDate: item.tanggalKembali })}
								</td>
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
