'use client';

import {
	CheckCircle2Icon,
	FileTextIcon,
	Loader2Icon,
	PencilIcon,
	PrinterIcon,
	RotateCcwIcon,
	Settings2Icon
} from 'lucide-react';
import Link from 'next/link';
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';

import { PreviewKopSurat } from '@/features/umum/kop-surat/components/common/preview';
import { useGetKopSuratDetail } from '@/features/umum/kop-surat/hooks';
import { NumberField } from '@/shared/components/field/number';
import { SelectField } from '@/shared/components/field/select';
import { Button } from '@/shared/components/ui/shadcn/button';
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle
} from '@/shared/components/ui/shadcn/sheet';
import { STATUS } from '@/shared/constants/status';
import { formatLongDate } from '@/shared/utils/date';
import { formatNip } from '@/shared/utils/nip';
import {
	formatCSSPage,
	formatCSSVariable,
	PAPER_SIZES,
	type PaperSizeKey
} from '@/shared/utils/print-css';
import { PATHNAME } from '../../constants';
import type { LabPengujianDetailData } from '../../types';
import {
	formatLhpBakuMutu,
	formatLhpKeterangan,
	formatLhpNilaiHasil,
	formatLhpNomor,
	getLhpIdentityPoints
} from '../../utils/format-lhp';
import { generateLhpDocx } from '../../utils/generate-docx-lhp';
import { groupParameterLhp } from '../../utils/group-parameter';

const FONT_FAMILIES = [
	{ value: 'arial', label: 'Arial' },
	{ value: 'arial narrow', label: 'Arial Narrow' },
	{ value: 'bookman old style', label: 'Bookman Old Style' },
	{ value: 'times new roman', label: 'Times New Roman' },
	{ value: 'default', label: 'Default' }
];

const PAPER_SIZE_OPTIONS = (Object.keys(PAPER_SIZES) as PaperSizeKey[]).map((key) => ({
	value: key,
	label: PAPER_SIZES[key].label
}));

type MarginConfig = { top: number; bottom: number; left: number; right: number };
const DEFAULT_MARGIN: MarginConfig = { top: 1.5, bottom: 1.5, left: 1.5, right: 1.5 };

type CetakLhpA4Props = { data: LabPengujianDetailData; canUpdate?: boolean };

export const CetakLhpA4 = ({ data, canUpdate = false }: CetakLhpA4Props) => {
	const kopSuratId = data.kopSuratId || 'default';
	const { data: kopSurat } = useGetKopSuratDetail({ id: kopSuratId });
	const { data: defaultKopSurat } = useGetKopSuratDetail({ id: 'default' });
	const effectiveKopSurat = kopSurat || defaultKopSurat;
	const isRegistered = data.status >= STATUS.REGISTERED;
	const [lineHeight, setLineHeight] = useState<number | null>(1.15);
	const [fontSize, setFontSize] = useState<number | null>(12);
	const [paperSize, setPaperSize] = useState<PaperSizeKey>('a4');
	const [margin, setMargin] = useState<MarginConfig>(DEFAULT_MARGIN);
	const [fontFamily, setFontFamily] = useState<string>('arial');
	const [scale, setScale] = useState<number>(100);
	const [isSheetOpen, setIsSheetOpen] = useState(false);
	const [isExportingWord, setIsExportingWord] = useState(false);

	const isMarginsLoaded = useRef(false);

	// Load stored print settings
	useEffect(() => {
		try {
			const storedPaper = localStorage.getItem('lab_lhp_preview_paper_size') as PaperSizeKey | null;
			if (storedPaper && PAPER_SIZES[storedPaper]) {
				setPaperSize(storedPaper);
			}
			const storedFont = localStorage.getItem('lab_lhp_preview_font');
			if (storedFont) {
				setFontFamily(storedFont);
			}
			const storedZoom = localStorage.getItem('lab_lhp_preview_zoom');
			if (storedZoom) {
				setScale(Number(storedZoom) || 100);
			}
			const storedLineHeight = localStorage.getItem('lab_lhp_preview_line_height');
			if (storedLineHeight) {
				const parsedLh = Number(storedLineHeight);
				if (!Number.isNaN(parsedLh)) setLineHeight(parsedLh);
			}
			const storedFontSize = localStorage.getItem('lab_lhp_preview_font_size');
			if (storedFontSize) {
				const parsedFs = Number(storedFontSize);
				if (!Number.isNaN(parsedFs)) setFontSize(parsedFs);
			}
			const storedMargins = localStorage.getItem('lab_lhp_preview_margins');
			if (storedMargins) {
				const parsed = JSON.parse(storedMargins);
				if (parsed && typeof parsed === 'object') {
					setMargin((prev) => ({ ...prev, ...parsed }));
				}
			}
		} catch (err) {
			console.error('Failed to load LHP print settings from localStorage:', err);
		} finally {
			isMarginsLoaded.current = true;
		}
	}, []);

	// Save settings when changed
	const handlePaperSizeChange = (val: PaperSizeKey) => {
		setPaperSize(val);
		try {
			localStorage.setItem('lab_lhp_preview_paper_size', val);
		} catch (e) {
			console.error(e);
		}
	};

	const handleFontFamilyChange = (val: string) => {
		setFontFamily(val);
		try {
			localStorage.setItem('lab_lhp_preview_font', val);
		} catch (e) {
			console.error(e);
		}
	};

	const handleScaleChange = (val: number | null) => {
		const num = val ?? 100;
		setScale(num);
		try {
			localStorage.setItem('lab_lhp_preview_zoom', String(num));
		} catch (e) {
			console.error(e);
		}
	};

	const handleLineHeightChange = (val: number | null) => {
		const num = val ?? 1.15;
		setLineHeight(num);
		try {
			localStorage.setItem('lab_lhp_preview_line_height', String(num));
		} catch (e) {
			console.error(e);
		}
	};

	const handleFontSizeChange = (val: number | null) => {
		const num = val ?? 12;
		setFontSize(num);
		try {
			localStorage.setItem('lab_lhp_preview_font_size', String(num));
		} catch (e) {
			console.error(e);
		}
	};

	const updateMargin = (field: keyof MarginConfig, val: number | null) => {
		const num = val === null || val === undefined || Number.isNaN(val) ? 1.5 : val;
		setMargin((prev) => {
			const next = { ...prev, [field]: num };
			try {
				localStorage.setItem('lab_lhp_preview_margins', JSON.stringify(next));
			} catch (e) {
				console.error(e);
			}
			return next;
		});
	};

	const handleResetMargins = () => {
		setMargin(DEFAULT_MARGIN);
		try {
			localStorage.setItem('lab_lhp_preview_margins', JSON.stringify(DEFAULT_MARGIN));
		} catch (e) {
			console.error(e);
		}
	};

	const handlePrint = () => {
		if (typeof window !== 'undefined') {
			window.print();
		}
	};

	const handleExportDocx = async () => {
		setIsExportingWord(true);
		const toastId = toast.loading('Sedang membuat berkas Word (.docx)...');
		try {
			await generateLhpDocx(data, effectiveKopSurat ?? null);
			toast.success('Berhasil Mengunduh Dokumen', {
				id: toastId,
				description: 'Laporan Hasil Uji (.docx) berhasil dibuat.'
			});
		} catch (error) {
			console.error('Failed to generate docx:', error);
			toast.error('Gagal Mengunduh Word', {
				id: toastId,
				description: 'Terjadi kesalahan saat membuat berkas dokumen Word.'
			});
		} finally {
			setIsExportingWord(false);
		}
	};

	const detailList = data.detail || [];
	const grouped = useMemo(() => groupParameterLhp(detailList), [detailList]);
	const identityPoints = useMemo(() => getLhpIdentityPoints(data), [data]);

	return (
		<>
			{/* Toolbar (Print: Hidden) */}
			<section className='sticky top-14 print:hidden'>
				<div className='z-10 mx-auto mb-2 flex w-fit flex-wrap items-center justify-center gap-3 rounded-lg border p-1 shadow backdrop-blur'>
					{!isRegistered && canUpdate && (
						<Button
							nativeButton={false}
							render={<Link href={`${PATHNAME}/${data.id}/edit`} />}
							size='sm'
							variant='outline'
						>
							<PencilIcon className='mr-1.5 size-4' />
							Edit LHU
						</Button>
					)}
					{!isRegistered && canUpdate && (
						<Button
							nativeButton={false}
							render={<Link href={`${PATHNAME}/${data.id}/confirm/register-number`} />}
							size='sm'
						>
							<CheckCircle2Icon className='mr-1.5 size-4' />
							Ambil Nomor LHU
						</Button>
					)}
					{isRegistered && canUpdate && (
						<Button
							nativeButton={false}
							render={<Link href={`${PATHNAME}/${data.id}/confirm/revoke-register-number`} />}
							size='sm'
							variant='destructive'
						>
							<RotateCcwIcon className='mr-1.5 size-4' />
							Batalkan Nomor LHU
						</Button>
					)}

					<Button onClick={() => setIsSheetOpen(true)} size='sm' variant='outline'>
						<Settings2Icon className='mr-1.5 size-4' />
						Pengaturan Kertas
					</Button>

					<Button
						className='gap-1.5'
						disabled={isExportingWord}
						onClick={handleExportDocx}
						size='sm'
						variant='outline'
					>
						{isExportingWord ? (
							<Loader2Icon className='size-4 animate-spin' />
						) : (
							<FileTextIcon className='size-4 text-blue-600' />
						)}
						Unduh Word (.docx)
					</Button>

					<Button className='gap-2' onClick={handlePrint} size='sm'>
						<PrinterIcon className='size-4' />
						Cetak Dokumen
					</Button>
				</div>
			</section>

			{/* Printable Sheet Area */}
			<section
				className='not-print:min-w-max'
				style={formatCSSVariable({ fontFamily, zoom: scale, lineHeight, fontSize })}
			>
				<style>
					{formatCSSPage({
						marginBottom: (margin.bottom ?? 1.5) * 10,
						marginLeft: (margin.left ?? 1.5) * 10,
						marginRight: (margin.right ?? 1.5) * 10,
						marginTop: (margin.top ?? 1.5) * 10,
						paperSize,
						zoom: scale
					})}
				</style>
				<div
					className='flat not-print:bg-muted not-print:text-card-foreground print-container w-fit min-w-fit not-print:mx-auto not-print:max-w-full not-print:overflow-auto not-print:rounded-md not-print:border not-print:border-dotted not-print:bg-clip-padding not-print:shadow print:p-0!'
					style={{
						padding: `${margin.top ?? 1.5}cm ${margin.right ?? 1.5}cm ${margin.bottom ?? 1.5}cm ${margin.left ?? 1.5}cm`
					}}
				>
					<div className='zoom-print'>
						{/* 1. Kop Surat */}
						<PreviewKopSurat data={effectiveKopSurat} />

						{/* 2. Judul & Nomor */}
						<div className='mt-1 space-y-1 text-center font-bold'>
							<h1 className='tracking-wide uppercase underline'>LAPORAN HASIL UJI</h1>
							<p className='leading-none'>Nomor : {formatLhpNomor(data)}</p>
						</div>

						{/* 3. 9 Poin Identitas */}
						<table className='mt-2 max-w-full min-w-full border-collapse'>
							<tbody>
								{identityPoints.map((item) => (
									<tr key={item.no}>
										<td className='w-64 py-0.5 align-top font-normal'>
											<span className='inline-block w-6'>{item.no}</span>
											<span>{item.label}</span>
										</td>
										<td className='w-4 py-0.5 text-center align-top'>:</td>
										<td className='py-0.5 align-top font-normal'>
											<span className={item.no === '2.' || item.no === '3.' ? 'font-semibold' : ''}>
												{item.value}
											</span>
										</td>
									</tr>
								))}
							</tbody>
						</table>

						{/* 4. Tabel Hasil Pengujian 7 Kolom */}
						<table className='table-print max-w-full min-w-full table-auto border-collapse [&_td]:px-1 [&_td]:py-0.5 [&_th]:px-1 [&_th]:py-0.5'>
							<thead>
								<tr className='bg-neutral-200 text-center font-bold text-neutral-900'>
									<th>NO.</th>
									<th className='text-left'>PARAMETER</th>
									<th className='text-left'>METODE PENGUJIAN</th>
									<th>UNIT</th>
									<th>HASIL</th>
									<th>KADAR MAKSIMUM</th>
									<th>KET</th>
								</tr>
							</thead>
							<tbody>
								{grouped.length === 0 ? (
									<tr>
										<td className='p-4 text-center text-neutral-500' colSpan={7}>
											Belum ada data parameter pengujian.
										</td>
									</tr>
								) : (
									grouped.map((group) => (
										<Fragment key={group.kelompokKey}>
											<tr className='bg-neutral-100 font-bold'>
												<td className='text-left' colSpan={7}>
													{group.label}
												</td>
											</tr>
											{group.items.map((item) => (
												<tr key={item.row.id || `${item.row.parameterId}-${item.no}`}>
													<td className='text-center'>{item.no}</td>
													<td>{item.row.namaParameter}</td>
													<td>{item.row.metode}</td>
													<td className='text-center'>{item.row.satuan}</td>
													<td className='text-center font-semibold'>{formatLhpNilaiHasil(item.row.hasil)}</td>
													<td className='text-center'>{formatLhpBakuMutu(item.row.bakuMutu)}</td>
													<td className='text-center'>
														{formatLhpKeterangan(item.row.keterangan, item.row.rasioCiLij)}
													</td>
												</tr>
											))}
										</Fragment>
									))
								)}
							</tbody>
						</table>

						{/* 5. Blok Tanda Tangan */}
						<div className='flex break-inside-avoid justify-end pt-4'>
							<div className='w-1/2 text-center'>
								<p>
									{data.tempatTtd || 'Lewoleba'}, {formatLongDate(data.tanggal)}
								</p>
								<p className='font-medium'>
									{data.penandatangan2Jabatan || 'Kepala Dinas Lingkungan Hidup'}
								</p>
								<div className='h-[2cm]' />
								<p className='font-bold uppercase underline'>
									{data.penandatangan2Nama || '( .............................................. )'}
								</p>
								{data.penandatangan2Pangkat && <p className='leading-none'>{data.penandatangan2Pangkat}</p>}
								{data.penandatangan2Nip && (
									<p className='leading-none'>{formatNip(data.penandatangan2Nip, 'NIP')}</p>
								)}
							</div>
						</div>
					</div>
				</div>
			</section>

			{/* Sheet Pengaturan Kertas (Print: Hidden) */}
			<Sheet modal={false} onOpenChange={setIsSheetOpen} open={isSheetOpen}>
				<SheetContent
					className='card m-0 overflow-auto p-0 md:max-w-md print:hidden'
					showOverlay={false}
					side='right'
				>
					<SheetHeader className='border-b p-4 pb-3'>
						<SheetTitle>Pengaturan Cetak LHU</SheetTitle>
						<SheetDescription>
							Sesuaikan ukuran kertas, margin dokumen, dan jenis huruf sebelum dicetak.
						</SheetDescription>
					</SheetHeader>
					<div className='form-content p-4 *:min-w-full'>
						<div>
							<h4 className='text-sm font-semibold'>Kertas & Tipografi</h4>
							<div className='mt-3 flex flex-wrap items-start justify-start gap-4'>
								<SelectField
									className='min-w-full'
									items={PAPER_SIZE_OPTIONS}
									label='Ukuran Kertas'
									onValueChange={(val) => {
										if (val?.value) handlePaperSizeChange(val.value as PaperSizeKey);
									}}
									value={paperSize}
								/>
								<SelectField
									className='min-w-full'
									items={FONT_FAMILIES}
									label='Jenis Huruf'
									onValueChange={(val) => handleFontFamilyChange(val?.value || 'arial')}
									value={fontFamily}
								/>
								<NumberField
									className='min-w-full'
									label='Zoom / Skala Cetak (%)'
									max={150}
									min={50}
									onChange={(val) => handleScaleChange(val)}
									value={scale}
								/>
								<div className='mt-3 grid grid-cols-2 gap-3'>
									<NumberField
										label={`Spasi`}
										max={2}
										min={1.0}
										onValueChange={handleLineHeightChange}
										step={0.05}
										value={lineHeight}
									/>
									<NumberField
										label={`Ukuran Huruf`}
										max={14}
										min={9}
										onValueChange={handleFontSizeChange}
										step={0.5}
										value={fontSize}
									/>
								</div>
							</div>
						</div>

						<div className='border-t pt-4'>
							<div className='flex items-center justify-between'>
								<h4 className='text-sm font-semibold'>Margin Dokumen (cm)</h4>
								<Button onClick={handleResetMargins} size='xs' variant='outline'>
									Reset Standar
								</Button>
							</div>

							<div className='mt-3 grid grid-cols-2 gap-3'>
								<NumberField
									label='Atas (cm)'
									max={5}
									min={0.5}
									onChange={(val) => updateMargin('top', val)}
									step={0.1}
									value={margin.top}
								/>
								<NumberField
									label='Bawah (cm)'
									max={5}
									min={0.5}
									onChange={(val) => updateMargin('bottom', val)}
									step={0.1}
									value={margin.bottom}
								/>
								<NumberField
									label='Kiri (cm)'
									max={5}
									min={0.5}
									onChange={(val) => updateMargin('left', val)}
									step={0.1}
									value={margin.left}
								/>
								<NumberField
									label='Kanan (cm)'
									max={5}
									min={0.5}
									onChange={(val) => updateMargin('right', val)}
									step={0.1}
									value={margin.right}
								/>
							</div>
						</div>
					</div>
				</SheetContent>
			</Sheet>
		</>
	);
};
