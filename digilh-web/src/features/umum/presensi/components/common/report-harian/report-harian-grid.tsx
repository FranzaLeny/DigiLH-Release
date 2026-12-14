import { cn } from '@/shared/utils/css';
import { formatTime } from '@/shared/utils/date';
import { formatNip } from '@/shared/utils/nip';
import type {
	PresensiLogSet,
	PresensiReportHarianPegawai,
	PresensiStatusPegawai
} from '../../../types';

type ReportHarianGridProps = {
	filteredPegawai: PresensiReportHarianPegawai[];
	cellStyle: React.CSSProperties;
	showPangkat?: boolean;
};

const getKeteranganHarian = (statusPegawai: PresensiStatusPegawai) => {
	switch (statusPegawai) {
		case 'alpa':
			return 'Tanpa Berita';
		case 'libur':
			return 'Libur';
		case 'sakit':
			return 'Sakit';
		case 'cuti':
			return 'Cuti';
		case 'tugas':
			return 'Tugas';
		default:
			return '';
	}
};

const selisihJamKerja = (jamKerja: number | null, jamKerjaEfektif: number | null) => {
	if (jamKerja != null && jamKerjaEfektif != null) {
		return (jamKerja - jamKerjaEfektif).toFixed(2);
	}
	return '-';
};

const StatusCell = ({
	status,
	masuk,
	pulang,
	mulaiIstirahat,
	selesaiIstirahat
}: PresensiLogSet) => {
	const { statusHari, statusPegawai, keterangan } = status ?? {};
	let ketHarian = getKeteranganHarian(statusPegawai);
	const isAlpa = statusPegawai === 'alpa';

	if (!ketHarian) {
		return (
			<>
				<td className='text-center'>{formatTime(masuk?.waktu)}</td>
				<td className='text-center'>{formatTime(mulaiIstirahat?.waktu)}</td>
				<td className='text-center'>{formatTime(selesaiIstirahat?.waktu)}</td>
				<td className='text-center'>{formatTime(pulang?.waktu)}</td>
			</>
		);
	}
	if (statusHari === 'hari_libur' && keterangan) {
		ketHarian += ` (${keterangan})`;
	}
	return (
		<td className={cn('text-center', isAlpa && 'bg-red-500/30')} colSpan={4}>
			{ketHarian}
		</td>
	);
};

export const ReportHarianGrid = ({
	filteredPegawai,
	cellStyle,
	showPangkat
}: ReportHarianGridProps) => {
	return (
		<table className='[&_td,&_th]:border-print min-w-full border-collapse [&_tr]:break-inside-avoid'>
			<thead>
				<tr>
					<th rowSpan={3} style={cellStyle}>
						No.
					</th>
					<th className='text-left' rowSpan={3} style={cellStyle}>
						Nama Pegawai (NIP)
					</th>
					<th rowSpan={3} style={cellStyle}>
						Jabatan
					</th>
					{showPangkat && (
						<th rowSpan={3} style={cellStyle}>
							Pangkat/
							<br />
							Gol.
						</th>
					)}
					<th colSpan={4} style={cellStyle}>
						Waktu Presensi (WITA)
					</th>
					<th colSpan={2} rowSpan={2} style={cellStyle}>
						Jumlah Jam
					</th>
					<th rowSpan={3} style={cellStyle}>
						Tanda Tangan
					</th>
				</tr>
				<tr>
					<th rowSpan={2} style={cellStyle}>
						Masuk
					</th>
					<th colSpan={2} style={cellStyle}>
						Istirahat
					</th>
					<th rowSpan={2} style={cellStyle}>
						Pulang
					</th>
				</tr>
				<tr>
					<th style={cellStyle}>Mulai</th>
					<th style={cellStyle}>Selesai</th>
					<th style={cellStyle}>Kerja</th>
					<th style={cellStyle}>Selisih</th>
				</tr>
			</thead>
			<tbody>
				{filteredPegawai.map((item, idx) => {
					const [partNama, ...partsGelar] = item.nama.split(', ');
					const nama = partsGelar.length > 0 ? `${partNama},` : partNama;
					return (
						<tr key={item.pegawaiId}>
							<td className='text-center' style={cellStyle}>
								{idx + 1}
							</td>
							<td className='min-w-40' style={cellStyle}>
								<div className='flex flex-col'>
									<div>
										{nama}
										<span className='whitespace-nowrap'> {partsGelar.join(', ')}</span>
									</div>
									<div className='whitespace-nowrap'>{formatNip(item.nip, 'NIP')}</div>
								</div>
							</td>
							<td className='min-w-40' style={cellStyle}>
								<span>{item.jabatan || '-'}</span>
							</td>
							{showPangkat && (
								<td style={cellStyle}>
									<span>{[item.pangkat, item.golongan].filter(Boolean).join(', ') || '-'}</span>
								</td>
							)}
							<StatusCell {...item.presensiLog} />

							<td className='text-center' style={cellStyle}>
								{item.presensiLog?.jamKerja?.toFixed(2) || '-'}
							</td>
							<td className='text-center' style={cellStyle}>
								{selisihJamKerja(item.presensiLog?.jamKerja, item.presensiLog?.jamKerjaEfektif)}
							</td>
							<td className='min-w-16 text-center' style={cellStyle}></td>
						</tr>
					);
				})}
			</tbody>
		</table>
	);
};
