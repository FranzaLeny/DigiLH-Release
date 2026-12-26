'use client';

import {
	AlertTriangle,
	ArrowLeft,
	BanIcon,
	CheckCircle2,
	ChevronDown,
	CircleXIcon,
	CopyIcon,
	FileDown,
	FileSpreadsheet,
	FileText,
	HashIcon,
	InfoIcon,
	type LucideIcon,
	PencilLine,
	Printer,
	RotateCcw,
	SendIcon,
	Settings2,
	TrashIcon
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import { useGetKopSuratDetail } from '@/features/umum/kop-surat/hooks';
import { usePangkatGolongan } from '@/features/umum/pangkat-golongan/hooks';
import { NumberField } from '@/shared/components/field/number';
import { SelectField } from '@/shared/components/field/select';
import { Link } from '@/shared/components/ui/link';
import { Button } from '@/shared/components/ui/shadcn/button';
import { Checkbox } from '@/shared/components/ui/shadcn/checkbox';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger
} from '@/shared/components/ui/shadcn/dropdown-menu';
import { Label } from '@/shared/components/ui/shadcn/label';
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle
} from '@/shared/components/ui/shadcn/sheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { STATUS } from '@/shared/constants/status';
import { useIsMobile } from '@/shared/hooks/use-mobile';
import { type AutoFitResult, measureAndCalculateAutoFit } from '@/shared/utils/auto-fit-print';
import {
	formatCSSPage,
	formatCSSVariable,
	PAPER_SIZES,
	type PaperSizeKey
} from '@/shared/utils/print-css';
import { toSlug } from '@/shared/utils/text';
import { PATHNAME, type PerjalananDinasAction } from '../../constants';
import { useGetManyPelaksana } from '../../hooks';
import type { PerjalananDinas } from '../../types';
import { generateSptSpdExcel } from '../../utils/generate-spt-spd-excel';
import {
	generateSptSrikandi,
	resolveSptSrikandiJenisKop,
	type SptSrikandiJenisKop
} from '../../utils/generate-spt-srikandi';
import { PreviewSpd } from './preview-spd';
import { PreviewSpdBelakang } from './preview-spd-belakang';
import { PreviewSpt } from './preview-spt';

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

type PreviewContainerProps = { data: PerjalananDinas; actions?: Set<PerjalananDinasAction> };

type ActionMenuGroup = {
	label: string;
	items: Array<{
		key: PerjalananDinasAction;
		label: string;
		icon: LucideIcon;
		href: (id: string) => string;
		variant?: 'destructive';
	}>;
};

const ACTION_MENU_GROUPS: ActionMenuGroup[] = [
	{
		label: 'Dokumen',
		items: [
			{ key: 'copy', label: 'Salin', icon: CopyIcon, href: (id) => `${PATHNAME}/${id}/copy` },
			{ key: 'edit', label: 'Ubah', icon: PencilLine, href: (id) => `${PATHNAME}/${id}/edit` }
		]
	},
	{
		label: 'Penomoran',
		items: [
			{
				key: 'pending',
				label: 'Ajukan Penomoran',
				icon: SendIcon,
				href: (id) => `${PATHNAME}/${id}/confirm/pending`
			},
			{
				key: 'cancel',
				label: 'Batalkan Ajuan',
				icon: RotateCcw,
				href: (id) => `${PATHNAME}/${id}/confirm/cancel`
			},
			{
				key: 'register',
				label: 'Ambil Nomor',
				icon: HashIcon,
				href: (id) => `${PATHNAME}/${id}/confirm/register`
			},
			{
				key: 'unregister',
				label: 'Batalkan Penomoran',
				icon: CircleXIcon,
				href: (id) => `${PATHNAME}/${id}/confirm/unregister`
			},
			{
				key: 'reject',
				label: 'Tolak Pengajuan',
				icon: BanIcon,
				href: (id) => `${PATHNAME}/${id}/confirm/reject`
			}
		]
	},
	{
		label: 'Lainnya',
		items: [
			{
				key: 'delete',
				label: 'Hapus',
				icon: TrashIcon,
				href: (id) => `${PATHNAME}/${id}/confirm/delete`,
				variant: 'destructive'
			}
		]
	}
];

type MarginConfig = { top: number; bottom: number; left: number; right: number };
type PageTabs = 'info' | 'spt' | 'spd' | 'belakang';

const MARGIN_CONFIG: MarginConfig = { top: 1.5, bottom: 1.5, left: 1.5, right: 1.5 };

const generateDocumentTitle = (
	tab: string,
	{
		nama,
		tanggalBerangkat,
		tempatTujuan
	}: { nama?: string; tanggalBerangkat?: string; tempatTujuan?: string }
) => {
	const name = toSlug(nama?.substring(0, 40));
	const lokasi = toSlug(tempatTujuan?.substring(0, 40));
	const title = `${name}-${toSlug(tanggalBerangkat)}-${lokasi}`;
	switch (tab) {
		case 'spd':
			return `${title} SPD-Depan`;
		case 'spt':
			return `${title} SPT`;
		case 'belakang':
			return `${title} SPD-Belakang`;
		default:
			return `Perjalanan Dinas ${title}`;
	}
};

export const PreviewContainer = ({
	data,
	actions = new Set<PerjalananDinasAction>()
}: PreviewContainerProps) => {
	const [paperSize, setPaperSize] = useState<PaperSizeKey>('a4');
	const [autoFitEnabled, setAutoFitEnabled] = useState(true);
	const [autoFitResult, setAutoFitResult] = useState<AutoFitResult>();
	const [scale, setScale] = useState<number | null>(100);
	const [lineHeight, setLineHeight] = useState<number | null>(2);
	const [fontSize, setFontSize] = useState<number | null>(12);
	const [fontFamily, setFontFamily] = useState<string | null>('arial');
	const [tabActive, setTabActive] = useState<PageTabs>('info');
	const [isSheetOpen, setIsSheetOpen] = useState(false);
	const [margin, setMargin] = useState(MARGIN_CONFIG);
	const isMarginsLoaded = useRef(false);
	const isPaperSizeLoaded = useRef(false);

	const isMobile = useIsMobile();

	useEffect(() => {
		try {
			const storedPaperSize = localStorage.getItem('pd_preview_paper_size') as PaperSizeKey | null;
			if (storedPaperSize && PAPER_SIZES[storedPaperSize]) {
				setPaperSize(storedPaperSize);
			}
		} catch (err) {
			console.error('Failed to load paper size setting:', err);
		} finally {
			isPaperSizeLoaded.current = true;
		}
	}, []);

	const handlePaperSizeChange = (val: PaperSizeKey) => {
		setPaperSize(val);
		try {
			localStorage.setItem('pd_preview_paper_size', val);
		} catch (err) {
			console.error('Failed to save paper size setting:', err);
		}
	};

	useEffect(() => {
		try {
			const storedAutoFit = localStorage.getItem('pd_preview_autofit');
			if (storedAutoFit !== null) {
				setAutoFitEnabled(storedAutoFit === 'true');
			}
		} catch (err) {
			console.error('Failed to load autofit setting:', err);
		}
	}, []);

	const handleToggleAutoFit = (checked: boolean) => {
		setAutoFitEnabled(checked);
		try {
			localStorage.setItem('pd_preview_autofit', String(checked));
		} catch (err) {
			console.error('Failed to save autofit setting:', err);
		}
	};

	useEffect(() => {
		try {
			const stored = localStorage.getItem('pd_preview_margins');
			if (stored) {
				const parsed = JSON.parse(stored);
				if (parsed && typeof parsed === 'object') {
					setMargin((prev) => ({ ...prev, ...parsed }));
				}
			}
		} catch (err) {
			console.error('Failed to load margins from localStorage:', err);
		} finally {
			isMarginsLoaded.current = true;
		}
	}, []);

	useEffect(() => {
		if (!isMarginsLoaded.current) return;
		try {
			localStorage.setItem('pd_preview_margins', JSON.stringify(margin));
		} catch (err) {
			console.error('Failed to save margins to localStorage:', err);
		}
	}, [margin]);

	const { back } = useRouter();

	const updateMargin = (field: keyof MarginConfig, val: number | null) => {
		const num = val === null || val === undefined || Number.isNaN(val) ? 1 : val;
		setMargin((prev) => ({ ...prev, [field]: num }));
	};

	const handleResetMargins = () => {
		setMargin(MARGIN_CONFIG);
	};

	const { data: defaultKopSurat } = useGetKopSuratDetail({ id: 'default' });
	const { formatPangkat } = usePangkatGolongan();
	const contentRef = useRef<HTMLDivElement>(null);
	const isAutoFittingRef = useRef(false);

	const currentPaperDimension = PAPER_SIZES[paperSize] || PAPER_SIZES.a4;

	const runAutoFit = useCallback(() => {
		if (!autoFitEnabled || !contentRef.current) return;
		if (isAutoFittingRef.current) return;

		isAutoFittingRef.current = true;
		try {
			const currentMargin = margin || MARGIN_CONFIG;
			const currentPaper = PAPER_SIZES[paperSize] || PAPER_SIZES.a4;
			const result = measureAndCalculateAutoFit(contentRef.current, {
				marginTop: (currentMargin.top ?? 1.5) * 10,
				marginBottom: (currentMargin.bottom ?? 1.5) * 10,
				paperHeightMm: currentPaper.height,
				paperWidthMm: currentPaper.width,
				fontFamily: fontFamily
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
			if (node) {
				contentRef.current = node;
				if (autoFitEnabled) {
					requestAnimationFrame(() => {
						runAutoFit();
					});
				}
			}
		},
		[autoFitEnabled, runAutoFit]
	);

	useEffect(() => {
		if (!autoFitEnabled) return;
		let rafId: number | null = null;

		const observer = new ResizeObserver(() => {
			if (rafId) cancelAnimationFrame(rafId);
			rafId = requestAnimationFrame(() => {
				runAutoFit();
			});
		});

		if (contentRef.current) {
			observer.observe(contentRef.current);
		}

		runAutoFit();

		return () => {
			if (rafId) cancelAnimationFrame(rafId);
			observer.disconnect();
		};
	}, [autoFitEnabled, runAutoFit]);

	const handlePrint = useCallback(async () => {
		// setIsSheetOpen(false);

		const waitForImages = (): Promise<void> => {
			return new Promise<void>((resolve) => {
				const images = contentRef.current?.querySelectorAll('img');
				if (!images || images.length === 0) {
					resolve();
					return;
				}

				let loadedCount = 0;
				const totalImages = images.length;

				const checkImages = () => {
					loadedCount++;
					if (loadedCount === totalImages) resolve();
				};

				images.forEach((img) => {
					if (img.complete) {
						checkImages();
					} else {
						img.addEventListener('load', checkImages);
						img.addEventListener('error', checkImages);
					}
				});
			});
		};

		await waitForImages();

		if (autoFitEnabled) {
			runAutoFit();
		}

		const originalTitle = document.title;
		document.title = generateDocumentTitle(tabActive, {
			nama: data?.pelaksana?.at(0)?.nama,
			tanggalBerangkat: data?.tanggalBerangkat,
			tempatTujuan: data.tempatTujuan
		});

		window.print();

		document.title = originalTitle;
	}, [tabActive, data, autoFitEnabled, runAutoFit]);

	const { data: overlapData } = useGetManyPelaksana(
		{
			pegawaiIds: data.pelaksana.map((p) => p.pegawaiId).filter((id): id is string => !!id),
			tanggalBerangkat: data.tanggalBerangkat,
			tanggalPulang: data.tanggalPulang,
			excludeId: data.id
		},
		{ enabled: !!data.pelaksana.length }
	);

	const [isDownloadingSrikandi, setIsDownloadingSrikandi] = useState(false);
	const [isDownloadingExcel, setIsDownloadingExcel] = useState(false);

	const defaultJenisKopSrikandi = resolveSptSrikandiJenisKop(data, defaultKopSurat);

	const handleDownloadSrikandi = useCallback(
		async (jenisKop?: SptSrikandiJenisKop) => {
			setIsDownloadingSrikandi(true);
			try {
				await generateSptSrikandi(data, {
					jenisKop: jenisKop ?? defaultJenisKopSrikandi,
					defaultKopSurat
				});
				toast.success('Berhasil', { description: 'Surat Tugas format SRIKANDI berhasil diunduh' });
			} catch (error) {
				toast.error('Gagal', {
					description:
						error instanceof Error ? error.message : 'Gagal mengunduh Surat Tugas format SRIKANDI'
				});
			} finally {
				setIsDownloadingSrikandi(false);
			}
		},
		[data, defaultJenisKopSrikandi, defaultKopSurat]
	);

	const handleDownloadExcel = useCallback(async () => {
		setIsDownloadingExcel(true);
		try {
			await generateSptSpdExcel(data, { defaultKopSurat, formatPangkat });
			toast.success('Berhasil', { description: 'Template SPT & SPD format Excel berhasil diunduh' });
		} catch (error) {
			toast.error('Gagal', {
				description: error instanceof Error ? error.message : 'Gagal mengunduh SPT & SPD format Excel'
			});
		} finally {
			setIsDownloadingExcel(false);
		}
	}, [data, defaultKopSurat, formatPangkat]);

	const isDownloading = isDownloadingSrikandi || isDownloadingExcel;

	const overlapItems = overlapData?.items ?? [];
	const hasOverlap = overlapItems.length > 0;
	const hasSpd = !!data.withSpd;
	const isInfoTab = tabActive === 'info';
	const canEdit = actions.has('edit');
	const visibleActionGroups = ACTION_MENU_GROUPS.map((group) => ({
		...group,
		items: group.items.filter((item) => actions.has(item.key))
	})).filter((group) => group.items.length > 0);
	return (
		<>
			<section className='sticky top-15 left-0 z-10 mx-auto w-full flex-none justify-center backdrop-blur not-md:flex md:w-fit print:hidden'>
				<div className='flex w-fit flex-wrap items-center justify-center gap-2 rounded-lg border p-1 shadow shadow'>
					<Button onClick={back} size={isMobile ? 'icon' : 'default'} variant='destructive'>
						<ArrowLeft className='size-4' />
						<span className='not-md:hidden'>Kembali</span>
					</Button>

					<Button onClick={() => setIsSheetOpen(true)} size={isMobile ? 'icon' : 'default'}>
						<Settings2 className='size-4' />
						<span className='not-md:hidden'>Pengaturan</span>
					</Button>
					<Button disabled={isInfoTab} onClick={handlePrint} size={isMobile ? 'icon' : 'default'}>
						<Printer className='size-3' />
						<span className='not-md:hidden'>Cetak</span>
					</Button>
					<DropdownMenu>
						<DropdownMenuTrigger
							render={
								<Button
									aria-label='Unduh dokumen perjalanan dinas'
									disabled={isDownloading}
									size={isMobile ? 'icon' : 'default'}
									variant='outline'
								/>
							}
						>
							<FileDown className='size-4' />
							<span className='not-md:hidden'>Unduh</span>
							<ChevronDown className='-mr-3 size-4 not-md:hidden' />
						</DropdownMenuTrigger>
						<DropdownMenuContent align='end' className='w-64'>
							<DropdownMenuGroup>
								<DropdownMenuLabel>Dokumen Perjalanan Dinas</DropdownMenuLabel>
								<DropdownMenuItem
									render={<Link href={`${PATHNAME}/${data.id}/laporan`} prefetch={false} />}
								>
									<FileText className='size-4' />
									Laporan Perjalanan Dinas
								</DropdownMenuItem>
							</DropdownMenuGroup>
							<DropdownMenuSeparator />
							<DropdownMenuGroup>
								<DropdownMenuLabel>Surat Tugas SRIKANDI (Word)</DropdownMenuLabel>
								<DropdownMenuItem onClick={() => void handleDownloadSrikandi('dinas')}>
									<FileText className='size-4' />
									Kop Dinas / SKPD {defaultJenisKopSrikandi === 'dinas' ? '(Default)' : ''}
								</DropdownMenuItem>
								<DropdownMenuItem onClick={() => void handleDownloadSrikandi('bupati')}>
									<FileText className='size-4' />
									Kop Bupati / Garuda {defaultJenisKopSrikandi === 'bupati' ? '(Default)' : ''}
								</DropdownMenuItem>
							</DropdownMenuGroup>
							<DropdownMenuSeparator />
							<DropdownMenuGroup>
								<DropdownMenuLabel>Template Terisi (Excel)</DropdownMenuLabel>
								<DropdownMenuItem onClick={() => void handleDownloadExcel()}>
									<FileSpreadsheet className='size-4' />
									SPT & SPD (.xlsx)
								</DropdownMenuItem>
							</DropdownMenuGroup>
						</DropdownMenuContent>
					</DropdownMenu>
					{visibleActionGroups.length > 0 && (
						<DropdownMenu>
							<DropdownMenuTrigger
								render={<Button aria-label='Aksi perjalanan dinas' size={isMobile ? 'icon' : 'default'} />}
							>
								<span className='not-md:hidden'>Pilihan</span>
								<ChevronDown className='size-4 md:-mr-3' />
							</DropdownMenuTrigger>
							<DropdownMenuContent align='end' className='w-56'>
								{visibleActionGroups.map((group, index) => (
									<Fragment key={group.label}>
										{index > 0 && <DropdownMenuSeparator />}
										<DropdownMenuGroup>
											<DropdownMenuLabel>{group.label}</DropdownMenuLabel>
											{group.items.map(({ key, label, icon: Icon, href, variant }) => (
												<DropdownMenuItem
													key={key}
													render={<Link href={href(data.id) as never} prefetch={false} />}
													variant={variant}
												>
													<Icon className='size-4' />
													{label}
												</DropdownMenuItem>
											))}
										</DropdownMenuGroup>
									</Fragment>
								))}
							</DropdownMenuContent>
						</DropdownMenu>
					)}
				</div>
			</section>
			<section
				className={isInfoTab ? 'mx-auto w-full max-w-3xl px-2 py-2' : 'not-print:min-w-max'}
				style={
					isInfoTab
						? undefined
						: formatCSSVariable({ fontFamily: fontFamily, fontSize, lineHeight, zoom: scale })
				}
			>
				{!isInfoTab && (
					<style>
						{formatCSSPage({
							marginBottom: margin?.bottom * 10,
							marginLeft: margin.left * 10,
							marginRight: margin.right * 10,
							marginTop: margin.top * 10,
							marginPageBottom: 6,
							paperSize,
							zoom: scale
						})}
					</style>
				)}

				<Tabs className='contents' onValueChange={setTabActive} value={tabActive}>
					<TabsList className='sticky top-27 left-0 my-1 w-fit max-w-svw scroll-m-4 flex-wrap border bg-transparent p-1 shadow backdrop-blur not-md:w-full md:mx-auto print:hidden'>
						<TabsTrigger value='info'>
							<span className='flex items-center gap-1.5'>
								<InfoIcon className='size-3.5' />
								Info
								{hasOverlap && (
									<span className='bg-destructive text-destructive-foreground inline-flex size-4 items-center justify-center rounded-full text-[10px] font-semibold'>
										{overlapItems.length}
									</span>
								)}
							</span>
						</TabsTrigger>
						<TabsTrigger value='spt'>Surat Tugas</TabsTrigger>
						<TabsTrigger disabled={!hasSpd} value='spd'>
							SPD Depan
						</TabsTrigger>
						<TabsTrigger disabled={!hasSpd} value='belakang'>
							SPD Belakang
						</TabsTrigger>
					</TabsList>

					<TabsContent className='mx-auto my-2 w-full max-w-3xl space-y-4 print:hidden' value='info'>
						<div className='bg-card rounded-lg border p-4 shadow-sm'>
							<div className='flex items-start gap-3'>
								{hasOverlap ? (
									<AlertTriangle className='text-destructive mt-0.5 size-5 shrink-0' />
								) : (
									<CheckCircle2 className='mt-0.5 size-5 shrink-0 text-emerald-600' />
								)}
								<div className='min-w-0 flex-1 space-y-2'>
									<div>
										<h3
											className={`text-sm font-semibold ${hasOverlap ? 'text-destructive' : 'text-foreground'}`}
										>
											{hasOverlap
												? `Peringatan Tumpang Tindih Jadwal (${overlapItems.length})`
												: 'Tidak Ada Jadwal Tumpang Tindih'}
										</h3>
										<p className='text-muted-foreground text-xs'>
											{hasOverlap
												? 'Ditemukan pegawai yang sedang atau akan melakukan perjalanan dinas lain pada periode ini.'
												: 'Seluruh pelaksana pada perjalanan dinas ini tidak memiliki bentrok jadwal lain.'}
										</p>
									</div>

									{hasOverlap && (
										<div className='space-y-2 pt-1'>
											{overlapItems.map((item) => (
												<div
													className='border-destructive/20 bg-destructive/5 rounded-md border p-3'
													key={`${item.pegawaiId}-${item.id}`}
												>
													<p className='text-sm font-semibold'>{item.nama}</p>
													<div className='text-muted-foreground mt-1 space-y-0.5 text-xs'>
														<p>
															<span className='font-medium'>Maksud:</span> {item.maksudPd}
														</p>
														<p>
															<span className='font-medium'>Tujuan:</span> {item.tempatTujuan}
														</p>
														<p>
															<span className='font-medium'>Periode:</span> {item.tanggalBerangkat} s/d{' '}
															{item.tanggalPulang}
														</p>
													</div>
												</div>
											))}
											{canEdit && (
												<div className='pt-1'>
													<Button
														nativeButton={false}
														render={<Link href={`${PATHNAME}/${data.id}/edit`} prefetch={false} />}
														size='sm'
														variant='outline'
													>
														<PencilLine className='size-4' />
														Ubah Perjalanan Dinas
													</Button>
												</div>
											)}
										</div>
									)}
								</div>
							</div>
						</div>

						<div className='bg-card rounded-lg border p-4 shadow-sm'>
							<div className='flex items-start gap-3'>
								<InfoIcon className='text-primary mt-0.5 size-5 shrink-0' />
								<div className='space-y-2 text-sm'>
									<h3 className='font-semibold'>Dasar Peraturan Format Dokumen</h3>
									<p className='text-muted-foreground text-xs leading-relaxed'>
										Format Surat Tugas (ST) dan Surat Perjalanan Dinas (SPD) pada halaman ini mengacu pada{' '}
										<span className='text-foreground font-medium'>
											Peraturan Bupati Lembata Nomor 42 Tahun 2025
										</span>{' '}
										tentang Perjalanan Dinas Jabatan bagi Pejabat Negara, Pejabat Daerah, dan Pegawai Aparatur
										Sipil Negara (Lampiran I.c dan Lampiran I.d), yang mencabut Peraturan Bupati Lembata Nomor
										35 Tahun 2024.
									</p>
									<p className='bg-muted/60 text-foreground/90 rounded-md border px-3 py-2 text-xs leading-relaxed'>
										Apabila terdapat perubahan format dokumen berdasarkan peraturan terbaru yang mencabut
										Peraturan Bupati Lembata Nomor 42 Tahun 2025 sehingga peraturan ini tidak berlaku lagi,
										mohon kepada pegawai/pengguna untuk segera melaporkannya kepada Admin sistem/Pengembang
										agar format dokumen dapat diperbarui.
									</p>
									<div className='flex flex-wrap gap-2 pt-1'>
										<Button onClick={() => setTabActive('spt')} size='sm' type='button'>
											Lihat Surat Tugas
										</Button>
										{hasSpd && (
											<Button onClick={() => setTabActive('spd')} size='sm' type='button' variant='outline'>
												Lihat SPD Depan
											</Button>
										)}
									</div>
								</div>
							</div>
						</div>

						<div className='border-border bg-card/50 text-muted-foreground rounded-lg border p-4 text-xs shadow-xs'>
							<div className='flex flex-wrap items-center justify-between gap-4 px-2'>
								<div className='border-border/30 flex flex-col gap-1 border-b pb-4 md:border-r md:border-b-0 md:pr-4 md:pb-0'>
									<span className='text-foreground/80 font-medium'>Dibuat oleh:</span>
									<span className='text-foreground/90 font-semibold'>
										{data.createdByUser?.name || data.createdBy || '-'}
										{data.createdByUser?.username ? ` (${data.createdByUser.username})` : ''}
									</span>
									<span className='text-muted-foreground/80 text-[10px]'>
										{data.createdAt
											? new Date(data.createdAt).toLocaleString('id-ID', {
													dateStyle: 'long',
													timeStyle: 'short'
												})
											: '-'}
									</span>
								</div>
								<div className='flex flex-col gap-1'>
									<span className='text-foreground/80 font-medium'>
										{data.status === STATUS.REGISTERED ? 'Didaftarkan oleh:' : 'Diubah oleh:'}
									</span>
									<span className='text-foreground/90 font-semibold'>
										{data.updatedByUser?.name || data.updatedBy || '-'}
										{data.updatedByUser?.username ? ` (${data.updatedByUser.username})` : ''}
									</span>
									<span className='text-muted-foreground/80 text-[10px]'>
										{data.updatedAt
											? new Date(data.updatedAt).toLocaleString('id-ID', {
													dateStyle: 'long',
													timeStyle: 'short'
												})
											: '-'}
									</span>
								</div>
							</div>
						</div>
					</TabsContent>

					{!isInfoTab && (
						<div
							className='flat not-print:bg-muted not-print:text-card-foreground mx-auto w-fit min-w-fit border-red-500 bg-clip-padding not-print:max-w-full not-print:overflow-auto not-print:rounded-md not-print:border not-print:border-dotted not-print:shadow print:p-0! [&_.zoom-print]:border-dashed [&_.zoom-print]:border-green-500 not-print:[&_.zoom-print]:border'
							style={{
								padding: `${margin.top ?? 1.5}cm ${margin.right ?? 1.5}cm ${margin.bottom ?? 1.5}cm ${margin.left ?? 1.5}cm`
							}}
						>
							<TabsContent className='mx-auto my-0' keepMounted={false} value='spt'>
								<div className='print-container' suppressHydrationWarning>
									<PreviewSpt
										className='zoom-print'
										data={data}
										defaultKopSurat={defaultKopSurat}
										key={'spt'}
										ref={setRef}
									/>
								</div>
							</TabsContent>
							<TabsContent className='mx-auto my-0' keepMounted={false} value='spd'>
								<div className='print-container' suppressHydrationWarning>
									<PreviewSpd
										className='zoom-print'
										data={data}
										defaultKopSurat={defaultKopSurat}
										id={'spd'}
										key={'spd'}
										ref={setRef}
									/>
								</div>
							</TabsContent>
							<TabsContent className='mx-auto my-0' keepMounted={false} value='belakang'>
								<div className='print-container' suppressHydrationWarning>
									<PreviewSpdBelakang className='zoom-print' data={data} key={'belakang'} ref={setRef} />
								</div>
							</TabsContent>
						</div>
					)}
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
									id='auto-fit-toggle'
									onCheckedChange={(checked) => handleToggleAutoFit(!!checked)}
								/>
								<Label className='cursor-pointer text-sm font-medium' htmlFor='auto-fit-toggle'>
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
									<AlertTriangle className='mt-0.5 size-3.5 shrink-0' />
									<span>
										Konten terlalu banyak untuk dimuat dalam 1 halaman{' '}
										{currentPaperDimension.label.split(' ')[0]} (zoom minimum 60% tercapai). Disarankan
										mengurangi jumlah pelaksana atau dasar surat.
									</span>
								</div>
							)}
						</div>

						<div>
							<div className='flex items-center justify-between'>
								<h4 className='text-sm font-semibold'>Kertas & Tipografi</h4>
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
								<h4 className='text-sm font-semibold'>
									Margin Kertas (cm){' '}
									<span className='text-muted-foreground text-xs font-normal'>
										(
										{tabActive === 'spt' ? 'Surat Tugas' : tabActive === 'spd' ? 'SPD Depan' : 'SPD Belakang'}
										)
									</span>
								</h4>
								<Button
									className='text-muted-foreground hover:text-foreground h-7 px-2 text-xs'
									onClick={handleResetMargins}
									size='sm'
									type='button'
									variant='ghost'
								>
									<RotateCcw className='mr-1 size-3' />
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
									value={margin?.top ?? 1.5}
								/>
								<NumberField
									label='Bawah (cm)'
									max={10}
									min={0}
									onValueChange={(val) => updateMargin('bottom', val)}
									step={0.1}
									value={margin?.bottom ?? 1.5}
								/>
								<NumberField
									label='Kiri (cm)'
									max={10}
									min={0}
									onValueChange={(val) => updateMargin('left', val)}
									step={0.1}
									value={margin?.left ?? 1.5}
								/>
								<NumberField
									label='Kanan (cm)'
									max={10}
									min={0}
									onValueChange={(val) => updateMargin('right', val)}
									step={0.1}
									value={margin?.right ?? 1.5}
								/>
							</div>
						</div>
					</div>
					<div className='form-actions border-t p-4'>
						<Button className='w-full' onClick={handlePrint}>
							<Printer className='size-3' />
							Cetak Sekarang
						</Button>
					</div>
				</SheetContent>
			</Sheet>
		</>
	);
};
