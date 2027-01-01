'use client';

import {
	AlertTriangleIcon,
	ArrowLeftIcon,
	CheckCircle2Icon,
	CopyIcon,
	FileDownIcon,
	InfoIcon,
	PencilIcon,
	PrinterIcon,
	RotateCcwIcon,
	Settings2Icon,
	Trash2Icon,
	Undo2Icon
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import { useGetKopSuratDetail } from '@/features/umum/kop-surat/hooks';
import { NumberField } from '@/shared/components/field/number';
import { SelectField } from '@/shared/components/field/select';
import { Button } from '@/shared/components/ui/button';
import { Link } from '@/shared/components/ui/link';
import { Checkbox } from '@/shared/components/ui/shadcn/checkbox';
import { Label } from '@/shared/components/ui/shadcn/label';
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle
} from '@/shared/components/ui/sheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { useIsMobile } from '@/shared/hooks/use-mobile';
import { type AutoFitResult, measureAndCalculateAutoFit } from '@/shared/utils/auto-fit-print';
import { formatLongDate } from '@/shared/utils/date';
import {
	formatCSSPage,
	formatCSSVariable,
	PAPER_SIZE_OPTIONS,
	PAPER_SIZES,
	type PaperSizeKey
} from '@/shared/utils/print-css';
import { type NotaDinasPdAction, PATHNAME } from '../../constants';
import type { NotaDinasPdDetail } from '../../types';
import { generateNotaDinasDocx } from '../../utils/generate-nota-dinas';
import { PreviewNotaDinas } from './preview-nota-dinas';

const FONT_FAMILIES = [
	{ value: 'arial', label: 'Arial' },
	{ value: 'arial narrow', label: 'Arial Narrow' },
	{ value: 'bookman old style', label: 'Bookman Old Style' },
	{ value: 'times new roman', label: 'Times New Roman' },
	{ value: 'default', label: 'Default' }
];

type MarginConfig = { top: number; bottom: number; left: number; right: number };
const MARGIN_CONFIG: MarginConfig = { top: 1.5, bottom: 1.5, left: 1.5, right: 1.5 };

type PreviewContainerProps = { data: NotaDinasPdDetail; actions: Set<NotaDinasPdAction> };

export const PreviewContainer = ({ data, actions }: PreviewContainerProps) => {
	const isMobile = useIsMobile();
	const { data: defaultKopSurat } = useGetKopSuratDetail({ id: 'default' });
	const [tabActive, setTabActive] = useState<'preview' | 'info'>('preview');
	const [paperSize, setPaperSize] = useState<PaperSizeKey>('a4');
	const [autoFitEnabled, setAutoFitEnabled] = useState(false);
	const [autoFitResult, setAutoFitResult] = useState<AutoFitResult>();
	const [scale, setScale] = useState<number | null>(100);
	const [lineHeight, setLineHeight] = useState<number | null>(1.5);
	const [fontSize, setFontSize] = useState<number | null>(12);
	const [fontFamily, setFontFamily] = useState<string | null>('arial');
	const [isSheetOpen, setIsSheetOpen] = useState(false);
	const [margin, setMargin] = useState<MarginConfig>(MARGIN_CONFIG);

	const contentRef = useRef<HTMLDivElement>(null);
	const isAutoFittingRef = useRef(false);
	const isMarginsLoaded = useRef(false);

	useEffect(() => {
		try {
			const storedPaperSize = localStorage.getItem('nd_preview_paper_size') as PaperSizeKey | null;
			if (storedPaperSize && PAPER_SIZES[storedPaperSize]) setPaperSize(storedPaperSize);
			const storedAutoFit = localStorage.getItem('nd_preview_autofit');
			if (storedAutoFit !== null) setAutoFitEnabled(storedAutoFit === 'true');
			const storedMargins = localStorage.getItem('nd_preview_margins');
			if (storedMargins) {
				const parsed = JSON.parse(storedMargins);
				if (parsed && typeof parsed === 'object') setMargin((prev) => ({ ...prev, ...parsed }));
			}
		} catch (err) {
			console.error('Failed to load Nota Dinas preview settings:', err);
		} finally {
			isMarginsLoaded.current = true;
		}
	}, []);

	useEffect(() => {
		if (!isMarginsLoaded.current) return;
		try {
			localStorage.setItem('nd_preview_margins', JSON.stringify(margin));
		} catch (err) {
			console.error('Failed to save margins:', err);
		}
	}, [margin]);

	const handlePaperSizeChange = (val: PaperSizeKey) => {
		setPaperSize(val);
		try {
			localStorage.setItem('nd_preview_paper_size', val);
		} catch (err) {
			console.error('Failed to save paper size:', err);
		}
	};

	const handleToggleAutoFit = (checked: boolean) => {
		setAutoFitEnabled(checked);
		try {
			localStorage.setItem('nd_preview_autofit', String(checked));
		} catch (err) {
			console.error('Failed to save autofit setting:', err);
		}
	};

	const updateMargin = (field: keyof MarginConfig, val: number | null) => {
		const num = val === null || val === undefined || Number.isNaN(val) ? 1 : val;
		setMargin((prev) => ({ ...prev, [field]: num }));
	};

	const currentPaperDimension = PAPER_SIZES[paperSize] || PAPER_SIZES.a4;

	const runAutoFit = useCallback(() => {
		if (!autoFitEnabled || !contentRef.current || isAutoFittingRef.current) return;
		isAutoFittingRef.current = true;
		try {
			const currentMargin = margin || MARGIN_CONFIG;
			const currentPaper = PAPER_SIZES[paperSize] || PAPER_SIZES.a4;
			const result = measureAndCalculateAutoFit(contentRef.current, {
				marginTop: (currentMargin.top ?? 1.5) * 10,
				marginBottom: (currentMargin.bottom ?? 1.5) * 10,
				paperHeightMm: currentPaper.height,
				paperWidthMm: currentPaper.width,
				fontFamily
			});
			setAutoFitResult(result);
			setScale((prev) => (prev === result.zoom ? prev : result.zoom));
			setLineHeight((prev) => (prev === result.lineHeight ? prev : result.lineHeight));
			setFontSize((prev) => (prev === result.fontSize ? prev : result.fontSize));
		} finally {
			requestAnimationFrame(() => {
				isAutoFittingRef.current = false;
			});
		}
	}, [autoFitEnabled, margin, fontFamily, paperSize]);

	const setRef = useCallback(
		(node: HTMLDivElement | null) => {
			if (!node) return;
			contentRef.current = node;
			if (autoFitEnabled) requestAnimationFrame(runAutoFit);
		},
		[autoFitEnabled, runAutoFit]
	);

	useEffect(() => {
		if (!autoFitEnabled) return;
		let rafId: number | null = null;
		const observer = new ResizeObserver(() => {
			if (rafId) cancelAnimationFrame(rafId);
			rafId = requestAnimationFrame(runAutoFit);
		});
		if (contentRef.current) observer.observe(contentRef.current);
		runAutoFit();
		return () => {
			if (rafId) cancelAnimationFrame(rafId);
			observer.disconnect();
		};
	}, [autoFitEnabled, runAutoFit]);

	const handleDownloadWord = async () => {
		try {
			await generateNotaDinasDocx(data, defaultKopSurat);
			toast.success('Berhasil', { description: 'Dokumen Nota Dinas Word berhasil diunduh.' });
		} catch (e) {
			const msg = e instanceof Error ? e.message : 'Gagal mengunduh dokumen Word.';
			toast.error('Gagal', { description: msg });
		}
	};

	const handlePrint = () => {
		setTabActive('preview');
		if (autoFitEnabled) runAutoFit();
		setTimeout(() => window.print(), 100);
	};

	const isInfoTab = tabActive === 'info';

	return (
		<>
			<section className='sticky top-15 left-0 z-10 mx-auto w-full flex-none justify-center backdrop-blur not-md:flex md:w-fit print:hidden'>
				<div className='flex w-fit flex-wrap items-center justify-center gap-2 rounded-lg border p-1 shadow'>
					<Button
						nativeButton={false}
						render={<Link href={PATHNAME as never} />}
						size={isMobile ? 'icon' : 'default'}
						variant='destructive'
					>
						<ArrowLeftIcon className='size-4' />
						<span className='not-md:hidden'>Kembali</span>
					</Button>
					{actions.has('edit') ? (
						<Button
							nativeButton={false}
							render={<Link href={`${PATHNAME}/${data.id}/edit` as never} />}
							size={isMobile ? 'icon' : 'default'}
						>
							<PencilIcon className='size-4' />
							<span className='not-md:hidden'>Ubah Draft</span>
						</Button>
					) : null}
					{actions.has('copy') ? (
						<Button
							nativeButton={false}
							render={<Link href={`${PATHNAME}/${data.id}/copy` as never} />}
							size={isMobile ? 'icon' : 'default'}
							variant='outline'
						>
							<CopyIcon className='size-4' />
							<span className='not-md:hidden'>Salin</span>
						</Button>
					) : null}
					<Button onClick={() => setIsSheetOpen(true)} size={isMobile ? 'icon' : 'default'}>
						<Settings2Icon className='size-4' />
						<span className='not-md:hidden'>Pengaturan</span>
					</Button>
					<Button disabled={isInfoTab} onClick={handlePrint} size={isMobile ? 'icon' : 'default'}>
						<PrinterIcon className='size-4' />
						<span className='not-md:hidden'>Cetak</span>
					</Button>
					<Button onClick={handleDownloadWord} size={isMobile ? 'icon' : 'default'} variant='outline'>
						<FileDownIcon className='size-4' />
						<span className='not-md:hidden'>Unduh Word</span>
					</Button>
					{actions.has('register-number') ? (
						<Button
							nativeButton={false}
							render={<Link href={`${PATHNAME}/${data.id}/confirm/register-number` as never} />}
							size={isMobile ? 'icon' : 'default'}
						>
							<CheckCircle2Icon className='size-4' />
							<span className='not-md:hidden'>Ambil Nomor</span>
						</Button>
					) : null}
					{actions.has('revoke-register-number') ? (
						<Button
							nativeButton={false}
							render={<Link href={`${PATHNAME}/${data.id}/confirm/revoke-register-number` as never} />}
							size={isMobile ? 'icon' : 'default'}
							variant='destructive'
						>
							<Undo2Icon className='size-4' />
							<span className='not-md:hidden'>Batalkan Nomor</span>
						</Button>
					) : null}
					{actions.has('delete') ? (
						<Button
							nativeButton={false}
							render={<Link href={`${PATHNAME}/${data.id}/confirm/delete` as never} />}
							size={isMobile ? 'icon' : 'default'}
							variant='destructive'
						>
							<Trash2Icon className='size-4' />
							<span className='not-md:hidden'>Hapus</span>
						</Button>
					) : null}
				</div>
			</section>

			<section
				className={isInfoTab ? 'mx-auto w-full max-w-3xl px-2 py-2' : 'not-print:min-w-max'}
				style={
					isInfoTab ? undefined : formatCSSVariable({ fontFamily, fontSize, lineHeight, zoom: scale })
				}
			>
				{!isInfoTab && (
					<style>
						{formatCSSPage({
							marginBottom: margin.bottom * 10,
							marginLeft: margin.left * 10,
							marginRight: margin.right * 10,
							marginTop: margin.top * 10,
							marginPageBottom: 6,
							paperSize,
							zoom: scale
						})}
					</style>
				)}

				<Tabs
					className='contents'
					onValueChange={(v) => setTabActive(v as 'preview' | 'info')}
					value={tabActive}
				>
					<TabsList className='bg-card/85 sticky top-27 left-0 my-1 w-fit max-w-full backdrop-blur not-md:w-full md:mx-auto print:hidden'>
						<TabsTrigger value='preview'>Nota Dinas (Perbup 42/2025)</TabsTrigger>
						<TabsTrigger value='info'>
							<InfoIcon className='size-3.5' />
							Info Perjalanan Dinas
						</TabsTrigger>
					</TabsList>

					{!isInfoTab && (
						<div
							className='flat not-print:bg-muted not-print:text-card-foreground mx-auto w-fit min-w-fit border-red-500 bg-clip-padding not-print:max-w-full not-print:overflow-auto not-print:rounded-md not-print:border not-print:border-dotted not-print:shadow print:p-0! [&_.zoom-print]:border-dashed [&_.zoom-print]:border-green-500 not-print:[&_.zoom-print]:border'
							style={{
								padding: `${margin.top ?? 1.5}cm ${margin.right ?? 1.5}cm ${margin.bottom ?? 1.5}cm ${margin.left ?? 1.5}cm`
							}}
						>
							<TabsContent className='mx-auto my-0' keepMounted={false} value='preview'>
								<div className='print-container' suppressHydrationWarning>
									<PreviewNotaDinas
										className='zoom-print not-print:h-auto! not-print:max-h-none! not-print:overflow-visible!'
										data={data}
										defaultKopSurat={defaultKopSurat}
										ref={setRef}
									/>
								</div>
							</TabsContent>
						</div>
					)}

					<TabsContent className='mx-auto my-2 w-full max-w-3xl print:hidden' value='info'>
						<div className='card space-y-3 text-sm'>
							<h3 className='font-semibold'>Informasi Perjalanan Dinas &amp; Snapshot RKA</h3>
							<p className='font-medium'>{data.maksudPd}</p>
							<p className='text-muted-foreground text-xs'>
								Tujuan: {data.tempatTujuan} | {formatLongDate(data.tanggalBerangkat)} s/d{' '}
								{formatLongDate(data.tanggalPulang)} ({data.jumlahHari} hari)
							</p>
							<p className='text-xs'>
								Kegiatan: {data.kodeKegiatan || '-'} {data.namaKegiatan || '-'}
							</p>
							<p className='text-xs'>
								Sub Kegiatan: {data.kodeSubGiat || '-'} {data.namaSubGiat || '-'}
							</p>
							<p className='text-muted-foreground text-xs'>
								Akun: {data.akun ? `${data.akun.kodeAkun} ${data.akun.namaAkun}` : data.kodeRekening || '-'}{' '}
								| Sumber Dana: {data.sumberDana || '-'}
							</p>
							<p className='text-xs'>
								Pelaksana: {data.pelaksana.map((p) => `${p.nama} (${p.jabatan})`).join(', ')}
							</p>
						</div>
					</TabsContent>
				</Tabs>
			</section>

			<Sheet modal={false} onOpenChange={setIsSheetOpen} open={isSheetOpen}>
				<SheetContent
					className='card m-0 overflow-auto p-0 md:max-w-md print:hidden'
					showOverlay={false}
					side='left'
				>
					<SheetHeader className='border-b p-4 pb-3'>
						<SheetTitle>Pengaturan Cetak</SheetTitle>
						<SheetDescription>
							Sesuaikan ukuran kertas, tata letak, dan margin dokumen sebelum dicetak.
						</SheetDescription>
					</SheetHeader>
					<div className='form-content *:min-w-full'>
						<div className='border-border bg-muted/40 flex flex-col gap-2 rounded-lg border p-3'>
							<div className='flex items-center gap-2'>
								<Checkbox
									checked={autoFitEnabled}
									id='nd-auto-fit-toggle'
									onCheckedChange={(checked) => handleToggleAutoFit(!!checked)}
								/>
								<Label className='cursor-pointer text-sm font-medium' htmlFor='nd-auto-fit-toggle'>
									Otomatis sesuaikan ke 1 halaman {currentPaperDimension.label.split(' ')[0]}
								</Label>
							</div>
							<p className='text-muted-foreground text-xs'>
								{autoFitEnabled
									? `Spasi baris, ukuran huruf, dan zoom disesuaikan otomatis agar dokumen pas dalam 1 halaman (${currentPaperDimension.label}).`
									: 'Mode manual aktif. Anda dapat mengatur zoom, spasi baris, dan ukuran font secara manual.'}
							</p>
							{autoFitEnabled && autoFitResult && !autoFitResult.fitted && (
								<div className='border-destructive/20 bg-destructive/10 text-destructive flex items-start gap-1.5 rounded-md border p-2 text-xs'>
									<AlertTriangleIcon className='mt-0.5 size-3.5 shrink-0' />
									<span>
										Konten terlalu banyak untuk dimuat dalam 1 halaman{' '}
										{currentPaperDimension.label.split(' ')[0]} (zoom minimum 60% tercapai).
									</span>
								</div>
							)}
						</div>

						<div>
							<div className='flex items-center justify-between'>
								<h4 className='text-sm font-semibold'>Kertas &amp; Tipografi</h4>
								{autoFitEnabled && (
									<span className='bg-primary/10 text-primary rounded px-1.5 py-0.5 text-[10px] font-medium'>
										Otomatis
									</span>
								)}
							</div>
							<div className='mt-2 flex h-fit flex-wrap items-start justify-start gap-4 *:min-w-[calc(50%-var(--spacing)*4)] *:flex-1'>
								<SelectField
									className='min-w-full!'
									items={PAPER_SIZE_OPTIONS}
									label='Ukuran Kertas'
									onValueChange={(val) => {
										if (val?.value) handlePaperSizeChange(val.value as PaperSizeKey);
									}}
									value={paperSize}
								/>
								<SelectField
									items={FONT_FAMILIES}
									label='Jenis Huruf'
									onValueChange={(val) => setFontFamily(val?.value || null)}
									value={fontFamily}
								/>
								<NumberField
									disabled={autoFitEnabled}
									label={`Perbesar (%) ${autoFitEnabled ? '(Auto)' : ''}`}
									max={150}
									min={50}
									onValueChange={setScale}
									step={1}
									value={scale}
								/>
								<NumberField
									disabled={autoFitEnabled}
									label={`Spasi ${autoFitEnabled ? '(Auto)' : ''}`}
									max={2}
									min={1.0}
									onValueChange={setLineHeight}
									step={0.05}
									value={lineHeight}
								/>
								<NumberField
									disabled={autoFitEnabled}
									label={`Ukuran Huruf ${autoFitEnabled ? '(Auto)' : ''}`}
									max={14}
									min={9}
									onValueChange={setFontSize}
									step={0.5}
									value={fontSize}
								/>
							</div>
						</div>

						<div className='border-t pt-4'>
							<div className='flex items-center justify-between'>
								<h4 className='text-sm font-semibold'>Margin Kertas (cm)</h4>
								<Button
									className='text-muted-foreground hover:text-foreground h-7 px-2 text-xs'
									onClick={() => setMargin(MARGIN_CONFIG)}
									size='sm'
									type='button'
									variant='ghost'
								>
									<RotateCcwIcon className='mr-1 size-3' />
									Reset
								</Button>
							</div>
							<div className='mt-3 grid grid-cols-2 gap-3'>
								<NumberField
									label='Atas (cm)'
									max={10}
									min={0}
									onValueChange={(val) => updateMargin('top', val)}
									step={0.1}
									value={margin.top}
								/>
								<NumberField
									label='Bawah (cm)'
									max={10}
									min={0}
									onValueChange={(val) => updateMargin('bottom', val)}
									step={0.1}
									value={margin.bottom}
								/>
								<NumberField
									label='Kiri (cm)'
									max={10}
									min={0}
									onValueChange={(val) => updateMargin('left', val)}
									step={0.1}
									value={margin.left}
								/>
								<NumberField
									label='Kanan (cm)'
									max={10}
									min={0}
									onValueChange={(val) => updateMargin('right', val)}
									step={0.1}
									value={margin.right}
								/>
							</div>
						</div>
					</div>
					<div className='form-actions border-t p-4'>
						<Button className='w-full' onClick={handlePrint}>
							<PrinterIcon className='size-4' />
							Cetak Sekarang
						</Button>
					</div>
				</SheetContent>
			</Sheet>
		</>
	);
};
