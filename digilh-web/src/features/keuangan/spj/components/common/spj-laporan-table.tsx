'use client';

import { mergeProps, useRender } from '@base-ui/react';
import { Fragment } from 'react';

import { cn } from '@/shared/utils/css';
import { formatAccountingNumber } from '@/shared/utils/number';
import type { LaporanSpjGroup, LaporanSpjItem } from '../../types';

const formatRp = (val: number | undefined | null) =>
	formatAccountingNumber(val, { prefix: 'Rp', emptyDisplay: 'Rp0,00', fractionDigits: 2 });

const summarizeBkuItems = (items: LaporanSpjItem[] = []): LaporanSpjItem =>
	items.reduce((acc, item) => {
		acc.sisa = item?.sisa?.map((val, i) => (val ?? 0) + (acc.sisa?.[i] ?? 0)) || acc.sisa;
		acc.realisasi =
			item?.realisasi?.map((val, i) => (val ?? 0) + (acc.realisasi?.[i] ?? 0)) || acc.realisasi;
		acc.lsGaji = item?.lsGaji?.map((val, i) => (val ?? 0) + (acc.lsGaji?.[i] ?? 0)) || acc.lsGaji;
		acc.lsLain = item?.lsLain?.map((val, i) => (val ?? 0) + (acc.lsLain?.[i] ?? 0)) || acc.lsLain;
		acc.upGuTu = item?.upGuTu?.map((val, i) => (val ?? 0) + (acc.upGuTu?.[i] ?? 0)) || acc.upGuTu;
		acc.realisasiTotal =
			item?.realisasiTotal?.map((val, i) => (val ?? 0) + (acc.realisasiTotal?.[i] ?? 0)) ||
			acc.realisasiTotal;
		acc.lsGajiTotal =
			item?.lsGajiTotal?.map((val, i) => (val ?? 0) + (acc.lsGajiTotal?.[i] ?? 0)) || acc.lsGajiTotal;
		acc.lsLainTotal =
			item?.lsLainTotal?.map((val, i) => (val ?? 0) + (acc.lsLainTotal?.[i] ?? 0)) || acc.lsLainTotal;
		acc.upGuTuTotal =
			item?.upGuTuTotal?.map((val, i) => (val ?? 0) + (acc.upGuTuTotal?.[i] ?? 0)) || acc.upGuTuTotal;
		acc.pagu = (item?.pagu ?? 0) + (acc.pagu ?? 0);
		return acc;
	}, {} as LaporanSpjItem);

const Th = ({ className, render, ...props }: useRender.ComponentProps<'td'>) => {
	return useRender({
		defaultTagName: 'th',
		props: mergeProps<'td'>({ className: cn('text-center', className) }, props),
		render,
		state: { slot: 'column' }
	});
};

const Td = ({ className, render, ...props }: useRender.ComponentProps<'td'>) => {
	return useRender({
		defaultTagName: 'td',
		props: mergeProps<'td'>({ className: cn('text-right', className) }, props),
		render,
		state: { slot: 'column' }
	});
};

const RowBkulaporan = ({
	bkuItems,
	bulan,
	hideKodeLevel,
	showJumlah
}: {
	bkuItems: LaporanSpjItem[];
	bulan: number;
	hideKodeLevel?: number;
	showJumlah?: boolean;
}) => {
	const idx = (bulan ?? 1) - 1;
	const summaryItems = bkuItems?.filter((item) => item.level === 1) ?? [];
	const summary = summarizeBkuItems(summaryItems);
	return (
		<>
			{bkuItems.map((item) => {
				const hideKode = item.level === hideKodeLevel;
				return (
					<Fragment key={item.kodeUrut}>
						<tr>
							{!hideKode && <Td className='text-left'>{item.kode}</Td>}
							<Td className='text-left' colSpan={hideKode ? 2 : 1}>
								{item.uraian}
							</Td>
							<Td>{formatRp(item.pagu)}</Td>
							<Td>{formatRp(idx > 0 ? (item.lsGajiTotal?.[idx - 1] ?? 0) : 0)}</Td>
							<Td>{formatRp(item.lsGaji?.[idx] ?? 0)}</Td>
							<Td>{formatRp(item.lsGajiTotal?.[idx] ?? 0)}</Td>
							<Td>{formatRp(idx > 0 ? (item.lsLainTotal?.[idx - 1] ?? 0) : 0)}</Td>
							<Td>{formatRp(item.lsLain?.[idx] ?? 0)}</Td>
							<Td>{formatRp(item.lsLainTotal?.[idx] ?? 0)}</Td>
							<Td>{formatRp(idx > 0 ? (item.upGuTuTotal?.[idx - 1] ?? 0) : 0)}</Td>
							<Td>{formatRp(item.upGuTu?.[idx] ?? 0)}</Td>
							<Td>{formatRp(item.upGuTuTotal?.[idx] ?? 0)}</Td>
							<Td>{formatRp(item.realisasiTotal?.[idx] ?? 0)}</Td>
							<Td>{formatRp(item.sisa?.[idx] ?? 0)}</Td>
						</tr>
					</Fragment>
				);
			})}
			{showJumlah && (
				<tr className='border-t-2 font-bold'>
					<Td className='py-6 text-left' colSpan={2}>
						Jumlah
					</Td>
					<Td>{formatRp(summary?.pagu ?? 0)}</Td>
					<Td>{formatRp(idx > 0 ? (summary?.lsGajiTotal?.[idx - 1] ?? 0) : 0)}</Td>
					<Td>{formatRp(summary?.lsGaji?.[idx] ?? 0)}</Td>
					<Td>{formatRp(summary?.lsGajiTotal?.[idx] ?? 0)}</Td>
					<Td>{formatRp(idx > 0 ? (summary?.lsLainTotal?.[idx - 1] ?? 0) : 0)}</Td>
					<Td>{formatRp(summary?.lsLain?.[idx] ?? 0)}</Td>
					<Td>{formatRp(summary?.lsLainTotal?.[idx] ?? 0)}</Td>
					<Td>{formatRp(idx > 0 ? (summary?.upGuTuTotal?.[idx - 1] ?? 0) : 0)}</Td>
					<Td>{formatRp(summary?.upGuTu?.[idx] ?? 0)}</Td>
					<Td>{formatRp(summary?.upGuTuTotal?.[idx] ?? 0)}</Td>
					<Td>{formatRp(summary?.realisasiTotal?.[idx] ?? 0)}</Td>
					<Td>{formatRp(summary?.sisa?.[idx] ?? 0)}</Td>
				</tr>
			)}
		</>
	);
};

const RowTitle = ({ title }: { title: string }) => {
	return (
		<tr className='bg-red-500/10 font-bold'>
			<Td className='text-left' colSpan={14}>
				{title}
			</Td>
		</tr>
	);
};

const RowJumlah = ({
	bkuItems,
	bulan,
	title
}: {
	bkuItems: LaporanSpjItem[];
	bulan: number;
	title: string;
}) => {
	const idx = (bulan ?? 1) - 1;
	const summary = summarizeBkuItems(bkuItems);
	return (
		<tr className='bg-blue-500/20 font-bold'>
			<Td className='text-left' colSpan={3}>
				{title}
			</Td>
			<Td>{formatRp(idx > 0 ? (summary?.lsGajiTotal?.[idx - 1] ?? 0) : 0)}</Td>
			<Td>{formatRp(summary?.lsGaji?.[idx] ?? 0)}</Td>
			<Td>{formatRp(summary?.lsGajiTotal?.[idx] ?? 0)}</Td>
			<Td>{formatRp(idx > 0 ? (summary?.lsLainTotal?.[idx - 1] ?? 0) : 0)}</Td>
			<Td>{formatRp(summary?.lsLain?.[idx] ?? 0)}</Td>
			<Td>{formatRp(summary?.lsLainTotal?.[idx] ?? 0)}</Td>
			<Td>{formatRp(idx > 0 ? (summary?.upGuTuTotal?.[idx - 1] ?? 0) : 0)}</Td>
			<Td>{formatRp(summary?.upGuTu?.[idx] ?? 0)}</Td>
			<Td>{formatRp(summary?.upGuTuTotal?.[idx] ?? 0)}</Td>
			<Td>{formatRp(summary?.realisasiTotal?.[idx] ?? 0)}</Td>
			<Td>{formatRp(summary?.sisa?.[idx] ?? 0)}</Td>
		</tr>
	);
};

const RowBku = ({
	bkuItems,
	bulan,
	showNumber,
	...props
}: { bkuItems: LaporanSpjItem[]; bulan: number; showNumber?: boolean } & Omit<
	React.ComponentProps<'tr'>,
	'children'
>) => {
	const idx = (bulan ?? 1) - 1;
	return bkuItems?.map((item, index) => {
		return (
			<Fragment key={item.kodeUrut}>
				<tr {...props} className={cn(props.className)}>
					<Td className='text-left whitespace-nowrap' colSpan={3}>
						{showNumber ? `${index + 1}. ` : ''}
						{item.uraian}
					</Td>

					<Td>{formatRp(idx > 0 ? (item.lsGajiTotal?.[idx - 1] ?? 0) : 0)}</Td>
					<Td>{formatRp(item.lsGaji?.[idx] ?? 0)}</Td>
					<Td>{formatRp(item.lsGajiTotal?.[idx] ?? 0)}</Td>
					<Td>{formatRp(idx > 0 ? (item.lsLainTotal?.[idx - 1] ?? 0) : 0)}</Td>
					<Td>{formatRp(item.lsLain?.[idx] ?? 0)}</Td>
					<Td>{formatRp(item.lsLainTotal?.[idx] ?? 0)}</Td>
					<Td>{formatRp(idx > 0 ? (item.upGuTuTotal?.[idx - 1] ?? 0) : 0)}</Td>
					<Td>{formatRp(item.upGuTu?.[idx] ?? 0)}</Td>
					<Td>{formatRp(item.upGuTuTotal?.[idx] ?? 0)}</Td>
					<Td>{formatRp(item.realisasiTotal?.[idx] ?? 0)}</Td>
					<Td>{formatRp(item.sisa?.[idx] ?? 0)}</Td>
				</tr>
			</Fragment>
		);
	});
};

const RowBkuPegeluaran = ({
	bku6 = [],
	bku7 = [],
	bku8 = [],
	bulan,
	bku9 = [],
	bku10 = [],
	bku11 = []
}: {
	bku6: LaporanSpjItem[];
	bku7: LaporanSpjItem[];
	bku8: LaporanSpjItem[];
	bku9: LaporanSpjItem[];
	bku10: LaporanSpjItem[];
	bku11: LaporanSpjItem[];
	bulan: number;
}) => {
	return (
		<>
			<RowTitle title='Pengeluaran :' />
			<RowTitle title='- SPJ :' />
			<RowBku bkuItems={bku6} bulan={bulan} />
			<RowTitle title='- Potongan :' />
			<RowBku bkuItems={bku7} bulan={bulan} showNumber />
			<RowJumlah bkuItems={bku7} bulan={bulan} title='Total Potongan' />
			<RowTitle title='- Pajak :' />
			<RowBku bkuItems={bku8} bulan={bulan} showNumber />
			<RowJumlah bkuItems={bku8} bulan={bulan} title='Total Pajak' />
			<RowTitle title='- SPJ (Neto) :' />
			<RowBku bkuItems={bku9} bulan={bulan} />
			<RowBku bkuItems={bku10} bulan={bulan} />
			<RowJumlah
				bkuItems={[...bku7, ...bku8, ...bku9, ...bku10]}
				bulan={bulan}
				title='Total Pengeluaran'
			/>
			<RowBku bkuItems={bku11} bulan={bulan} className='font-bold' />
		</>
	);
};

const RowBkuPenerimaan = ({ sp2d, bulan }: { sp2d: LaporanSpjItem[]; bulan: number }) => {
	return (
		<>
			<RowTitle title='Penerimaan :' />
			<RowTitle title='- SP2D:' />
			<RowBku bkuItems={sp2d} bulan={bulan} />
			<RowJumlah bkuItems={sp2d} bulan={bulan} title='JUMLAH PENERIMAAN SP2D BRUTO' />
		</>
	);
};

type SpjLaporanTableProps = { spj?: LaporanSpjGroup['spj']; bulan: number };

export const SpjLaporanTable = ({ spj, bulan }: SpjLaporanTableProps) => {
	return (
		<table className='table-print'>
			<thead className='bg-background sticky top-13 z-10 print:bg-transparent'>
				<tr>
					<Th rowSpan={2}>Kode Rekening</Th>
					<Th rowSpan={2}>Uraian</Th>
					<Th rowSpan={2}>Jumlah Anggaran</Th>
					<Td colSpan={3} render={<th />}>
						SPJ - LS Gaji
					</Td>
					<Td className='text-center' colSpan={3} render={<th />}>
						SPJ - LS Barang & Jasa
					</Td>
					<Td className='text-center' colSpan={3} render={<th />}>
						SPJ - UP/GU/TU
					</Td>
					<Th rowSpan={2}>
						Jumlah SPJ (LS +<br />
						UP/GU/TU) s.d
						<br />
						Bulan ini
					</Th>
					<Th rowSpan={2}>
						Sisa Pagu
						<br />
						Anggaran
					</Th>
				</tr>
				<tr>
					<Th>s.d. Bulan Lalu</Th>
					<Th>Bulan Ini</Th>
					<Th>s.d. Bulan Ini</Th>
					<Th>s.d. Bulan Lalu</Th>
					<Th>Bulan Ini</Th>
					<Th>s.d. Bulan Ini</Th>
					<Th>s.d. Bulan Lalu</Th>
					<Th>Bulan Ini</Th>
					<Th>s.d. Bulan Ini</Th>
				</tr>
				<tr className='text-center'>
					<Th>1</Th>
					<Th>2</Th>
					<Th>3</Th>
					<Th>4</Th>
					<Th>5</Th>
					<Th>6 = (4+5)</Th>
					<Th>7</Th>
					<Th>8</Th>
					<Th>9 = (7+8)</Th>
					<Th>10</Th>
					<Th>11</Th>
					<Th>12 = (10+11)</Th>
					<Th>13 = (6+9+12)</Th>
					<Th>14 = (3-13)</Th>
				</tr>
			</thead>
			<tbody>
				{spj && Object.keys(spj).length > 0 ? (
					<>
						<RowBkulaporan bkuItems={spj?.['bku.001'] ?? []} bulan={bulan} />
						<RowBkulaporan bkuItems={spj?.['bku.002'] ?? []} bulan={bulan} hideKodeLevel={1} showJumlah />

						<RowBkuPenerimaan bulan={bulan} sp2d={[...(spj?.['bku.003'] ?? [])]} />
						<RowBkuPegeluaran
							bku6={spj['bku.006']}
							bku7={spj['bku.007']}
							bku8={spj['bku.008']}
							bku9={spj['bku.009']}
							bku10={spj['bku.010']}
							bku11={spj['bku.011']}
							bulan={bulan}
						/>
					</>
				) : (
					<tr>
						<td
							className='border border-gray-300 p-4 text-center text-gray-500 print:border-black'
							colSpan={14}
						>
							Tidak ada data
						</td>
					</tr>
				)}
			</tbody>
		</table>
	);
};
