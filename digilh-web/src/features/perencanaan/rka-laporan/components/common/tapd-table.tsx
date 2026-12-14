import { useReportSettings } from '../../hooks';
import type { LapRkaTapdAnggota } from '../../types';

type TapdTableProps = { tapd: LapRkaTapdAnggota[] | null; catatan?: string[] };

export const TapdTable = ({ tapd, catatan }: TapdTableProps) => {
	const { settings } = useReportSettings();
	const showPembahasan = settings?.showPembahasan ?? true;
	const showTapd = settings?.showTapd ?? true;
	const catatanRows = [];
	const maxLenCatatan = Math.max(2, catatan?.length ?? 0);
	for (let i = 0; i < maxLenCatatan; i++) {
		catatanRows.push(catatan?.[i] || '');
	}
	return (
		<>
			{showPembahasan && (
				<table className='table-print w-full break-inside-avoid'>
					<tbody>
						<tr>
							<td>
								<span className='inline-block w-24'>Pembahasan</span>:
							</td>
						</tr>
						<tr>
							<td>
								<span className='inline-block w-24'>Tanggal</span>:
							</td>
						</tr>
						<tr>
							<td>
								<span className='inline-block w-24'>Catatan</span>:
							</td>
						</tr>
						<tr>
							<td>
								<ul className='list-outside list-decimal pl-5'>
									{catatanRows?.map((catatan, i) => (
										<li key={`catatan-${i}`}>{catatan ? catatan : <span> &hellip;</span>}</li>
									))}
								</ul>
								<div>dst.</div>
							</td>
						</tr>
					</tbody>
				</table>
			)}

			{showTapd && (
				<table className='table-print break-inside-avoid'>
					<thead className='text-center font-bold'>
						<tr>
							<th className='uppercase' colSpan={5}>
								TIM ANGGARAN PEMERINTAH DAERAH
							</th>
						</tr>
						<tr>
							<th>NO</th>
							<th>Nama</th>
							<th>NIP</th>
							<th>Jabatan</th>
							<th>Tanda Tangan</th>
						</tr>
					</thead>
					<tbody>
						{tapd && tapd.length > 0 ? (
							tapd.map((member, idx) => (
								<tr key={member.id || idx}>
									<td className='h-[10mm] py-0! text-center'>{idx + 1}.</td>
									<td>{member.nama || 'Nama Tim Anggota'}</td>
									<td>{member.nip || '00000000000000000000'}</td>
									<td>{member.jabatan || 'Jabatan'}</td>
									<td />
								</tr>
							))
						) : (
							<tr>
								<td className='text-center'>1.</td>
								<td>Nama Anggota Tim Anggaran </td>
								<td>00000000000000000000</td>
								<td>Jabatan</td>
								<td />
							</tr>
						)}
					</tbody>
				</table>
			)}
		</>
	);
};
