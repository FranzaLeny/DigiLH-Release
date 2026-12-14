import { cn } from '@/shared/utils/css';
import { formatCurrency } from '@/shared/utils/number';
import { useReportSettings } from '../../../hooks';
import type { LapRkaSubGiatItem, LapRkaSubGiatOutput } from '../../../types';

type IndikatorTableSubProps = { subKegiatan: LapRkaSubGiatItem; isJadwalPerubahan: boolean };

type IndikatorRow = {
	id: string;
	tolakUkurSebelum: string;
	targetSebelum: string;
	tolakUkur: string;
	target: string;
};

const getDataRows = ({
	aktifList,
	murniList
}: {
	aktifList: LapRkaSubGiatOutput[];
	murniList: LapRkaSubGiatOutput[];
}): IndikatorRow[] => {
	const maxLen = Math.max(aktifList.length, murniList.length);

	const rows: IndikatorRow[] = [];
	for (let i = 0; i < maxLen; i++) {
		const aktif = aktifList[i] || null;
		const murni = murniList[i] || null;
		rows.push({
			id: aktif?.id || murni?.id || `r-${i}`,
			tolakUkurSebelum: murni?.tolakUkur || '-',
			targetSebelum: murni?.targetTeks || '-',
			tolakUkur: aktif?.tolakUkur || '-',
			target: aktif?.targetTeks || '-'
		});
	}
	return rows;
};

type RenderRowsProps = { label: string; isPerubahan: boolean; rows: IndikatorRow[] };

const RenderRows = ({ label, rows, isPerubahan }: RenderRowsProps) => {
	const maxLen = rows.length;
	const noData = rows.some((row) => row.id === 'empty');
	if (isPerubahan) {
		return rows.map((row, index) => (
			<tr
				className={cn('print:bg-transparent', noData && 'bg-destructive/50')}
				key={`${label}-${row.id}`}
			>
				{index === 0 && (
					<td className='align-middle' rowSpan={maxLen}>
						{label}
					</td>
				)}
				<td>{row.tolakUkurSebelum}</td>
				<td className='text-center'>{row.targetSebelum}</td>
				<td>{row.tolakUkur}</td>
				<td className='text-center'>{row.target}</td>
			</tr>
		));
	}
	return rows.map((row, index) => (
		<tr
			className={cn('print:bg-transparent', noData && 'bg-destructive/50')}
			key={`${label}-${index}`}
		>
			{index === 0 && (
				<td className='align-middle' rowSpan={maxLen}>
					{label}
				</td>
			)}
			<td>{row.tolakUkur}</td>
			<td className='text-center'>{row.target}</td>
		</tr>
	));
};

type IndikatorTableHeaderProps = { isPerubahan: boolean };

const IndikatorTableHeader = ({ isPerubahan }: IndikatorTableHeaderProps) => {
	return (
		<>
			<tr>
				<td className='text-center font-bold' colSpan={isPerubahan ? 5 : 3}>
					Indikator dan Tolak Ukur Kinerja Kegiatan
				</td>
			</tr>

			<tr className='text-center font-bold'>
				<td className='align-middle' rowSpan={isPerubahan ? 2 : 1}>
					Indikator
				</td>
				<td colSpan={isPerubahan ? 2 : 1}>{isPerubahan ? 'Sebelum' : 'Tolok Ukur Kinerja'}</td>
				<td colSpan={isPerubahan ? 2 : 1}>{isPerubahan ? 'Sesudah' : 'Target Kinerja'}</td>
			</tr>
			{isPerubahan && (
				<tr className='text-center font-bold'>
					<td>Tolok Ukur Kinerja</td>
					<td>Target Kinerja</td>
					<td>Tolok Ukur Kinerja</td>
					<td>Target Kinerja</td>
				</tr>
			)}
		</>
	);
};

function getShowData<T>(
	dataAktif: T,
	dataMurni: T,
	isJadwalPerubahan: boolean,
	isPerubahan: boolean
): { murniList: T; aktifList: T } {
	let aktifList = dataAktif;
	let murniList = dataMurni;
	if (isJadwalPerubahan && !isPerubahan) {
		aktifList = dataAktif;
	} else if (!isJadwalPerubahan && isPerubahan) {
		murniList = dataAktif;
	}
	return { aktifList, murniList };
}

export const IndikatorTable = ({ subKegiatan, isJadwalPerubahan }: IndikatorTableSubProps) => {
	const { settings } = useReportSettings();
	const isPerubahan = settings.showAs === 'perubahan';

	const dana = getShowData(subKegiatan.pagu, subKegiatan.paguMurni, isJadwalPerubahan, isPerubahan);
	const capaian = getShowData(
		subKegiatan.capaian,
		subKegiatan.capaianMurni,
		isJadwalPerubahan,
		isPerubahan
	);
	const hasil = getShowData(
		subKegiatan.hasil,
		subKegiatan.hasilMurni,
		isJadwalPerubahan,
		isPerubahan
	);
	const output = getShowData(
		subKegiatan.output,
		subKegiatan.outputMurni,
		isJadwalPerubahan,
		isPerubahan
	);

	const capaianRows = getDataRows(capaian);

	const hasilRows = getDataRows(hasil);

	const outputRows = getDataRows(output);

	const danaTeks = 'Dana yang dibutuhkan';
	const masukanRows = getDataRows({
		aktifList: [{ id: 'masukan', tolakUkur: danaTeks, targetTeks: formatCurrency(dana.aktifList) }],
		murniList: [{ id: 'masukan', tolakUkur: danaTeks, targetTeks: formatCurrency(dana.murniList) }]
	});

	return (
		<table className='table-print'>
			<tbody>
				<IndikatorTableHeader isPerubahan={isPerubahan} />
				<RenderRows isPerubahan={isPerubahan} label='Capaian Program' rows={capaianRows} />
				<RenderRows isPerubahan={isPerubahan} label='Masukan' rows={masukanRows} />
				<RenderRows isPerubahan={isPerubahan} label='Keluaran' rows={outputRows} />
				<RenderRows isPerubahan={isPerubahan} label='Hasil' rows={hasilRows} />
			</tbody>
		</table>
	);
};
