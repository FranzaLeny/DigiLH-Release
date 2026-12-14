'use client';

import { useReportSettingsContext } from '@/features/umum/presensi/providers/report-settings-provider';
import { cn } from '@/shared/utils/css';
import { formatLongDate, formatLongDateTime } from '@/shared/utils/date';
import { formatNip } from '@/shared/utils/nip';
import { camelToTitleCase } from '@/shared/utils/text';
import type {
	PresensiLogSet,
	PresensiReportBulananPegawai,
	ReportPresensiPengaturan
} from '../../../types';

type ReportBulananGridProps = {
	filteredPegawai: PresensiReportBulananPegawai[];
	pengaturan: ReportPresensiPengaturan;
};

const checkIsHoliday = (dateStr: string, pengaturan?: ReportPresensiPengaturan) => {
	if (!pengaturan) return false;
	const inHariLibur = pengaturan.hariLibur?.some((hl) => hl.tanggal === dateStr);
	if (inHariLibur) return true;

	if (pengaturan.jadwalHarian && pengaturan.jadwalHarian.length > 0) {
		const parts = dateStr.split('-');
		if (parts.length === 3) {
			const year = Number.parseInt(parts[0], 10);
			const month = Number.parseInt(parts[1], 10);
			const day = Number.parseInt(parts[2], 10);
			const dayOfWeek = new Date(year, month - 1, day).getDay();

			const jadwal = pengaturan.jadwalHarian.find((j) => j.hari === dayOfWeek);
			if (jadwal) {
				return jadwal.isLibur === 1 || (typeof jadwal.isLibur === 'boolean' && jadwal.isLibur);
			}
		}
	}
	return false;
};

const DiffJamKerja = ({
	jamkerja,
	jamkerjaefektif,
	style
}: {
	jamkerja: number | undefined;
	jamkerjaefektif: number | undefined;
	style: React.CSSProperties;
}) => {
	let selisih = 0;
	if (typeof jamkerja === 'number' && typeof jamkerjaefektif === 'number') {
		selisih = jamkerja - jamkerjaefektif;
	}
	const isNegatif = selisih < 0;
	const text = selisih !== 0 ? selisih.toFixed(2) : '-';
	return (
		<td className={cn('border-print text-center', isNegatif && 'bg-red-400/10')} style={style}>
			{text}
		</td>
	);
};

const getStatusData = (dayLogs: PresensiLogSet, isHoliday?: boolean) => {
	const times = ['masuk', 'pulang', 'mulaiIstirahat', 'selesaiIstirahat'] as const;
	const isComplete = times.every((time) => !!dayLogs?.[time]);

	let hasDialog = false;
	let hasList = false;
	let className = cn('bg-green-500/10');
	let val = '';

	switch (dayLogs?.status?.statusPegawai) {
		case 'sakit':
			val = 'S';
			break;
		case 'tugas':
			hasDialog = true;
			val = 'T';
			break;
		case 'cuti':
			hasList = true;
			val = 'C';
			break;
		case 'hadir':
			hasList = true;
			hasDialog = true;
			val = 'H';
			break;
		case 'belum_presensi':
			className = isHoliday ? 'bg-red-500/30' : cn('bg-foreground/50 print:bg-transparent');
			val = isHoliday ? '' : '';
			break;
		default:
			hasDialog = !isHoliday && isComplete;
			hasList = !isHoliday && isComplete;
			className = isHoliday ? 'bg-red-500/30' : cn('bg-pink-500/20');
			val = isHoliday ? '' : 'TB';
			break;
	}
	return { hasDialog, hasList, className, value: val, times };
};

const DateCell = ({
	dateStr,
	pengaturan,
	style,
	dayLogs,
	id,
	namaPegawai
}: {
	dateStr: string;
	pengaturan?: ReportPresensiPengaturan;
	style: React.CSSProperties;
	dayLogs: PresensiLogSet;
	id: string;
	namaPegawai: string;
}) => {
	const isHoliday = checkIsHoliday(dateStr, pengaturan);
	const { hasDialog, hasList, className, value, times } = getStatusData(dayLogs, isHoliday);
	const Component = hasDialog ? 'button' : 'div';
	return (
		<td className={cn('border-print', className)} style={style}>
			<div className='flex size-full items-center justify-center p-px'>
				<Component
					data-trigger='hover'
					popoverTarget={hasDialog ? `dialog-${dateStr}-${id}` : undefined}
					// style={{ fontSize: '14px' }}
					type='button'
				>
					{value}
				</Component>

				{hasDialog && (
					<div
						className='bg-card m-auto min-w-sm space-y-2 rounded-md px-5 py-4 font-sans text-sm backdrop:backdrop-blur-xs print:hidden'
						id={`dialog-${dateStr}-${id}`}
						popover='auto'
					>
						<h6 className='font-bold'>{namaPegawai}</h6>
						<p className='text-muted-foreground'>{formatLongDate(dateStr)}</p>
						<p>{dayLogs.status.keterangan}</p>
						{hasList && (
							<>
								<h6 className='border-b font-semibold'>Detail Absensi Hari Ini</h6>
								<ul className='list-decimal space-y-1'>
									{times.map((time) => {
										const val = dayLogs?.[time]?.waktu;
										const textLabel = val
											? `Presensi ${camelToTitleCase(time)} pada ${formatLongDateTime(val)}`
											: `Tidak melakukan presensi ${camelToTitleCase(time)}`;
										return (
											<li className='ml-4 pl-2' key={`${dateStr}-${id}-${time}`}>
												{textLabel}
											</li>
										);
									})}
								</ul>
							</>
						)}
					</div>
				)}
			</div>
		</td>
	);
};

export const ReportBulananGrid = ({ pengaturan, filteredPegawai }: ReportBulananGridProps) => {
	const { settings } = useReportSettingsContext();
	const dates = Object.keys(filteredPegawai?.[0]?.presensiLogs || {});

	const holidayClass = 'bg-red-500/30';
	const cellStyle = {
		paddingTop: `${settings.paddingVertical}px`,
		paddingBottom: `${settings.paddingVertical}px`,
		paddingLeft: `${settings.paddingHorizontal}px`,
		paddingRight: `${settings.paddingHorizontal}px`
	};
	const datesCellStyle = {
		paddingTop: `${settings.paddingVertical}px`,
		paddingBottom: `${settings.paddingVertical}px`,
		paddingLeft: '3px',
		paddingRight: '3px'
	};

	return (
		<table className='w-full border-collapse'>
			<thead>
				<tr>
					<th className='border-print' rowSpan={2} style={datesCellStyle}>
						No.
					</th>
					<th className='border-print' rowSpan={2} style={datesCellStyle}>
						Nama Pegawai (NIP)
					</th>
					<th className='border-print' colSpan={dates.length} style={datesCellStyle}>
						Tanggal
					</th>
					<th className='border-print' colSpan={5} style={datesCellStyle}>
						Jumlah
					</th>
					<th className='border-print' colSpan={3} style={datesCellStyle}>
						Jam Kerja
					</th>
				</tr>
				<tr>
					{dates.map((dateStr) => {
						const isHoliday = checkIsHoliday(dateStr, pengaturan);
						return (
							<th
								className={cn('border-print min-w-5', isHoliday && holidayClass)}
								key={dateStr}
								style={datesCellStyle}
							>
								{dateStr.split('-')[2]}
							</th>
						);
					})}

					<th className='border-print' style={datesCellStyle} title='Total Hadir'>
						H
					</th>
					<th className='border-print' style={datesCellStyle} title='Total Cuti'>
						C
					</th>
					<th className='border-print' style={datesCellStyle} title='Total Sakit'>
						S
					</th>
					<th className='border-print' style={datesCellStyle} title='Total Tugas'>
						T
					</th>
					<th className='border-print' style={datesCellStyle} title='Total Tidak Hadir / Alpa'>
						TH
					</th>
					<th className='border-print' style={datesCellStyle} title='Jam Kerja Efektif'>
						Efektif
					</th>
					<th className='border-print' style={datesCellStyle} title='Jam Kerja'>
						Jam
					</th>
					<th className='border-print' style={datesCellStyle} title='Selisih Jam Kerja'>
						Selisih
					</th>
				</tr>
			</thead>
			<tbody>
				{filteredPegawai.map((item, idx) => {
					const [partNama, ...partsGelar] = item.nama.split(', ');
					const nama = partsGelar.length > 0 ? `${partNama},` : partNama;
					return (
						<tr key={item.pegawaiId}>
							<td className='border-print text-center' style={datesCellStyle}>
								{idx + 1}
							</td>
							<td className='border-print' style={cellStyle}>
								<div className='flex min-w-30 flex-col'>
									<div>
										{nama}
										<span className='whitespace-nowrap'> {partsGelar.join(', ')}</span>
									</div>
									<div className='whitespace-nowrap'>{formatNip(item.nip, 'NIP')}</div>
								</div>
							</td>
							{dates.map((dateStr) => {
								const dayLogs = item?.presensiLogs?.[dateStr];

								return (
									<DateCell
										dateStr={dateStr}
										dayLogs={dayLogs}
										id={item.pegawaiId}
										key={`${item.pegawaiId}-${dateStr}`}
										namaPegawai={item.nama}
										pengaturan={pengaturan}
										style={datesCellStyle}
									/>
								);
							})}

							<td className='border-print text-center' style={datesCellStyle}>
								{item.jumlahPresensi?.hariHadir && item.jumlahPresensi.hariHadir > 0
									? item.jumlahPresensi.hariHadir
									: '-'}
							</td>
							<td className='border-print text-center' style={datesCellStyle}>
								{item.jumlahPresensi?.hariCuti && item.jumlahPresensi.hariCuti > 0
									? item.jumlahPresensi.hariCuti
									: '-'}
							</td>
							<td className='border-print text-center' style={datesCellStyle}>
								{item.jumlahPresensi?.hariSakit && item.jumlahPresensi.hariSakit > 0
									? item.jumlahPresensi.hariSakit
									: '-'}
							</td>
							<td className='border-print text-center' style={datesCellStyle}>
								{item.jumlahPresensi?.hariTugas && item.jumlahPresensi.hariTugas > 0
									? item.jumlahPresensi.hariTugas
									: '-'}
							</td>
							<td className='border-print text-center' style={datesCellStyle}>
								{item.jumlahPresensi?.hariAlpa && item.jumlahPresensi.hariAlpa > 0
									? item.jumlahPresensi.hariAlpa
									: '-'}
							</td>
							<td className='border-print text-center' style={datesCellStyle}>
								{item?.jumlahPresensi?.jamKerjaEfektif?.toFixed(2) || '-'}
							</td>

							<td className='border-print text-center' style={datesCellStyle}>
								{item?.jumlahPresensi?.jamKerja?.toFixed(2) || '-'}
							</td>
							<DiffJamKerja
								jamkerja={item?.jumlahPresensi?.jamKerja}
								jamkerjaefektif={item?.jumlahPresensi?.jamKerjaEfektif}
								style={datesCellStyle}
							/>
						</tr>
					);
				})}
			</tbody>
		</table>
	);
};
