'use client';

import { EyeIcon, MoreHorizontalIcon, PenSquareIcon, TrashIcon } from 'lucide-react';
import Link from 'next/link';

import type { RkaSubGiat } from '@/features/perencanaan/rka-sub-kegiatan/types';
import { Badge } from '@/shared/components/ui/shadcn/badge';
import { Button } from '@/shared/components/ui/shadcn/button';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger
} from '@/shared/components/ui/shadcn/dropdown-menu';
import { TableHeader } from '@/shared/components/ui/shadcn/table';
import {
	TableBody,
	TableCell,
	TableHead,
	TableRow,
	TableSection
} from '@/shared/components/ui/table-data';
import { cn } from '@/shared/utils/css';
import { getRincianBasePath } from '../../constants';
import {
	getObjekBelanjaConfig,
	getRkaSubGiatRinciActions,
	hasRincianMurniData
} from '../../service';
import type { RkaSubGiatRinciTreeRow } from '../../types';

type RincianTableProps = {
	subGiat: RkaSubGiat;
	rows: RkaSubGiatRinciTreeRow[];
	userRole?: string | null;
	isPerubahanView?: boolean;
};

const formatNumber = (value: number): string => {
	return new Intl.NumberFormat('id-ID').format(value);
};

const formatTax = (tax: number, hasValue: number): string => {
	if (!hasValue) return '-';
	if (!tax) return '0%';
	return `${tax}%`;
};

const formatPagu = (pagu: number, hasValue?: boolean): string => {
	const check = typeof hasValue === 'boolean' ? hasValue : pagu;
	if (!check) return '-';
	return formatNumber(pagu);
};

const formatSelisih = (selisih: number, hasValue: boolean): string => {
	if (!hasValue) return '-';
	if (selisih === 0) return '0';
	const formatted = formatNumber(Math.abs(selisih));
	return selisih < 0 ? `(${formatted})` : formatted;
};

const getIndentationClass = (group: number): string => {
	switch (group) {
		case 1:
		case 2:
		case 10:
			return 'font-bold';
		case 3:
		case 4:
		case 5:
		case 6:
			return 'font-semibold';
		case 7:
		case 8:
			return 'font-medium';
		case 9:
			return 'font-normal';
		default:
			return '';
	}
};

type RincianTableRowProps = {
	row: RkaSubGiatRinciTreeRow;
	subGiat: RkaSubGiat;
	isPerubahanView: boolean;
	isJadwalPerubahan: boolean;
	userRole?: string | null;
	basePath: string;
};

const RincianTableRow = ({
	row,
	subGiat,
	isPerubahanView,
	isJadwalPerubahan,
	userRole,
	basePath
}: RincianTableRowProps) => {
	const isDeleted = row.isDeleted;
	const indentClass = getIndentationClass(row.group);
	const cellClass = cn('align-middle', isDeleted && 'bg-destructive/10');

	const murni = isJadwalPerubahan
		? {
				koefisien: row.koefisienMurni,
				hargaSatuan: row.hargaSatuanMurni,
				satuan: row.satuanMurni,
				pajak: row.pajakMurni,
				totalHarga: row.totalHargaMurni
			}
		: {
				koefisien: row.koefisien,
				hargaSatuan: row.hargaSatuan,
				satuan: row.satuan,
				pajak: row.pajak,
				totalHarga: row.totalHarga
			};

	const selisihVal = formatSelisih(row.totalHarga - murni.totalHarga, !isDeleted);
	const isSummary = row.group === 10;
	const isHeaderGroup = (row.group >= 1 && row.group <= 8) || isSummary;
	const config = row.group === 9 ? getObjekBelanjaConfig(row.jenisBl) : null;
	const isMurniZeroed =
		isJadwalPerubahan && row.group === 9 && hasRincianMurniData(row) && row.totalHarga === 0;
	const actions =
		row.group === 9 ? getRkaSubGiatRinciActions({ subGiat, item: row, userRole }) : null;

	let displayUraian: React.ReactNode = <span>{row.uraian}</span>;
	if (row.group === 7) {
		displayUraian = (
			<span>
				[#] {row.uraian}
				{row.isPaket === 1 && (
					<Badge className='ml-1.5 text-[10px]' variant='secondary'>
						Paket
					</Badge>
				)}
			</span>
		);
	} else if (row.group === 8) {
		displayUraian = <span>[-] {row.uraian}</span>;
	}

	const mismatchWarning = row.isSipdDanaMismatch ? (
		<div className='text-destructive text-[11px] font-medium'>Sumber Dana SIPD Tidak sesuai</div>
	) : null;

	return (
		<TableRow
			className={cn(
				indentClass,
				row.group <= 6 && 'bg-muted/40',
				row.group === 7 && 'bg-muted/20',
				row.group === 8 && 'bg-muted/10',
				isSummary && 'bg-muted/60',
				isMurniZeroed && 'bg-amber-500/5 opacity-80',
				row.isSipdDanaMismatch && 'bg-destructive/10'
			)}
		>
			<TableCell
				className={cn(cellClass, 'text-left whitespace-normal')}
				colSpan={isSummary ? 5 : isHeaderGroup ? 5 : 1}
			>
				<div>
					{!isSummary && (row.group <= 6 || mismatchWarning) && (
						<span className='mr-1'>{row.group <= 6 ? row.kode : mismatchWarning}</span>
					)}
					{displayUraian}
					{row.group === 7 && row.namaDana && (
						<span className='text-muted-foreground ml-1 font-normal'> {row.namaDana}</span>
					)}
				</div>
				{row.group === 9 && row.spek && row.spek !== '-' && (
					<div className='text-muted-foreground mt-0.5'>Spesifikasi: {row.spek}</div>
				)}
				{row.group === 9 && row.lokusAkunTeks && (
					<div className='text-muted-foreground mt-0.5'>
						{config?.lokusLabel || 'Lokus'}: {row.lokusAkunTeks}
					</div>
				)}
				{isMurniZeroed && (
					<Badge className='mt-1 text-[10px]' variant='secondary'>
						Dinolkan
					</Badge>
				)}
			</TableCell>

			{isPerubahanView && (
				<>
					{!isHeaderGroup && (
						<>
							<TableCell className={cn(cellClass, 'text-center')}>{murni.koefisien || '-'}</TableCell>
							<TableCell className={cn(cellClass, 'text-right tabular-nums')}>
								{formatPagu(murni.hargaSatuan, !!murni.totalHarga)}
							</TableCell>
							<TableCell className={cn(cellClass, 'text-center')}>{murni.satuan || '-'}</TableCell>
							<TableCell className={cn(cellClass, 'text-center')}>
								{formatTax(murni.pajak, murni.totalHarga)}
							</TableCell>
						</>
					)}
					<TableCell className={cn(cellClass, 'text-right tabular-nums')}>
						{formatPagu(murni.totalHarga, !isDeleted)}
					</TableCell>
					{isHeaderGroup && <TableCell className={cellClass} colSpan={4} />}
				</>
			)}

			{!isHeaderGroup && (
				<>
					<TableCell className={cn(cellClass, 'text-center')}>{row.koefisien || '-'}</TableCell>
					<TableCell className={cn(cellClass, 'text-right tabular-nums')}>
						{formatPagu(row.hargaSatuan, !!row.totalHarga)}
					</TableCell>
					<TableCell className={cn(cellClass, 'text-center')}>{row.satuan || '-'}</TableCell>
					<TableCell className={cn(cellClass, 'text-center')}>
						{formatTax(row.pajak, row.totalHarga)}
					</TableCell>
				</>
			)}

			<TableCell className={cn(cellClass, 'text-right tabular-nums')}>
				{formatPagu(row.totalHarga, !isDeleted)}
			</TableCell>

			{isPerubahanView && (
				<TableCell
					className={cn(
						cellClass,
						'text-right tabular-nums',
						row.totalHarga - murni.totalHarga > 0 && 'text-emerald-600 dark:text-emerald-400',
						row.totalHarga - murni.totalHarga < 0 && 'text-amber-600 dark:text-amber-400'
					)}
				>
					{selisihVal}
				</TableCell>
			)}

			<TableCell className={cn(cellClass, 'text-center')}>
				{row.group === 9 && actions && actions.size > 0 ? (
					<DropdownMenu>
						<DropdownMenuTrigger
							render={
								<Button size='icon-sm' variant='ghost'>
									<MoreHorizontalIcon className='size-4' />
								</Button>
							}
						/>
						<DropdownMenuContent align='end'>
							{actions.has('view') && (
								<DropdownMenuItem render={<Link href={`${basePath}/${row.id}/view`} />}>
									<EyeIcon className='mr-2 size-4' />
									Lihat
								</DropdownMenuItem>
							)}
							{actions.has('edit') && (
								<DropdownMenuItem render={<Link href={`${basePath}/${row.id}/edit`} />}>
									<PenSquareIcon className='mr-2 size-4' />
									Ubah
								</DropdownMenuItem>
							)}
							{actions.has('delete') && (
								<DropdownMenuItem
									className='text-destructive focus:text-destructive'
									render={<Link href={`${basePath}/${row.id}/confirm/delete`} />}
								>
									<TrashIcon className='mr-2 size-4' />
									Hapus
								</DropdownMenuItem>
							)}
						</DropdownMenuContent>
					</DropdownMenu>
				) : null}
			</TableCell>
		</TableRow>
	);
};

export const RincianTable = ({ subGiat, rows, userRole, isPerubahanView }: RincianTableProps) => {
	const isJadwalPerubahan = subGiat.rkaJadwal?.isPerubahan === 1;
	const showPerubahan = isPerubahanView ?? isJadwalPerubahan;
	const basePath = getRincianBasePath(subGiat.id);
	const colSpan = showPerubahan ? 13 : 7;

	return (
		// <TableSection className='[&_table]:border-collapse [&_table]:border-0! [&_td]:border! [&_th]:border!'>
		<TableSection className='[&_table]:border-separate [&_table]:border-spacing-0 [&_tbody_tr:last-child_td]:border-b-0 [&_td]:border-r [&_td]:border-b [&_td:last-child]:border-r-0 [&_th]:border-r [&_th]:border-b [&_th]:backdrop-blur-md [&_th:last-child]:border-r-0'>
			<TableHeader>
				{showPerubahan ? (
					<>
						<TableRow className='text-center font-bold'>
							{/* <TableHead className='text-center' rowSpan={3}>
								Kode Rekening
							</TableHead> */}
							<TableHead className='min-w-64 text-center' rowSpan={3}>
								Uraian
							</TableHead>
							<TableHead className='text-center' colSpan={10}>
								Rincian Perhitungan
							</TableHead>
							<TableHead className='text-center' rowSpan={3}>
								Bertambah
								<br />
								(Berkurang)
							</TableHead>
							<TableHead className='text-center' rowSpan={3}>
								#
							</TableHead>
						</TableRow>
						<TableRow className='text-center font-bold'>
							<TableHead className='text-center' colSpan={5}>
								Sebelum
							</TableHead>
							<TableHead className='text-center' colSpan={5}>
								Sesudah
							</TableHead>
						</TableRow>
						<TableRow className='text-center font-bold'>
							<TableHead className='text-center'>Koefisien</TableHead>
							<TableHead className='text-center'>Harga</TableHead>
							<TableHead className='text-center'>Satuan</TableHead>
							<TableHead className='text-center'>PPN</TableHead>
							<TableHead className='text-center'>Jumlah</TableHead>
							<TableHead className='text-center'>Koefisien</TableHead>
							<TableHead className='text-center'>Harga</TableHead>
							<TableHead className='text-center'>Satuan</TableHead>
							<TableHead className='text-center'>PPN</TableHead>
							<TableHead className='text-center'>Jumlah</TableHead>
						</TableRow>
					</>
				) : (
					<>
						<TableRow className='text-center font-bold'>
							{/* <TableHead className='text-center' rowSpan={2}>
								Kode Rekening
							</TableHead> */}
							<TableHead className='min-w-64 text-center' rowSpan={2}>
								Uraian
							</TableHead>
							<TableHead className='text-center' colSpan={5}>
								Rincian Perhitungan
							</TableHead>
							<TableHead className='text-center' rowSpan={2}>
								#
							</TableHead>
						</TableRow>
						<TableRow className='text-center font-bold'>
							<TableHead className='text-center'>Koefisien</TableHead>
							<TableHead className='text-center'>Harga</TableHead>
							<TableHead className='text-center'>Satuan</TableHead>
							<TableHead className='text-center'>PPN</TableHead>
							<TableHead className='text-center'>Jumlah</TableHead>
						</TableRow>
					</>
				)}
			</TableHeader>
			<TableBody>
				{rows.length === 0 ? (
					<TableRow>
						<TableCell className='text-muted-foreground py-10 text-center' colSpan={colSpan}>
							Belum ada data rincian belanja pada sub kegiatan ini.
						</TableCell>
					</TableRow>
				) : (
					rows.map((row) => (
						<RincianTableRow
							basePath={basePath}
							isJadwalPerubahan={isJadwalPerubahan}
							isPerubahanView={showPerubahan}
							key={`${row.group}_${row.id}`}
							row={row}
							subGiat={subGiat}
							userRole={userRole}
						/>
					))
				)}
			</TableBody>
		</TableSection>
	);
};
