'use client';

import { InfoIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import { useGetKopSuratDetail } from '@/features/umum/kop-surat/hooks';
import { usePangkatGolongan } from '@/features/umum/pangkat-golongan/hooks';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { useIsMobile } from '@/shared/hooks/use-mobile';
import { type AutoFitResult, measureAndCalculateAutoFit } from '@/shared/utils/auto-fit-print';
import {
	formatCSSPage,
	formatCSSVariable,
	PAPER_SIZES,
	type PaperSizeKey
} from '@/shared/utils/print-css';
import { toSlug } from '@/shared/utils/text';
import type { PerjalananDinasAction } from '../../constants';
import { useGetManyPelaksana } from '../../hooks';
import type { PerjalananDinas } from '../../types';
import { generateSptSpdExcel } from '../../utils/generate-spt-spd-excel';
import {
	generateSptSrikandi,
	resolveSptSrikandiJenisKop,
	type SptSrikandiJenisKop
} from '../../utils/generate-spt-srikandi';
import { PreviewInfoTab } from './preview-info-tab';
import {
	MARGIN_CONFIG,
	type MarginConfig,
	type PageTabs,
	PreviewPrintSettingsSheet
} from './preview-print-settings-sheet';
import { PreviewSpd } from './preview-spd';
import { PreviewSpdBelakang } from './preview-spd-belakang';
import { PreviewSpt } from './preview-spt';
import { PreviewToolbar } from './preview-toolbar';

type PreviewContainerProps = { data: PerjalananDinas; actions?: Set<PerjalananDinasAction> };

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
	return (
		<>
			<PreviewToolbar
				actions={actions}
				defaultJenisKopSrikandi={defaultJenisKopSrikandi}
				id={data.id}
				isDownloading={isDownloading}
				isInfoTab={isInfoTab}
				isMobile={isMobile}
				onBack={back}
				onDownloadExcel={handleDownloadExcel}
				onDownloadSrikandi={handleDownloadSrikandi}
				onOpenSettings={() => setIsSheetOpen(true)}
				onPrint={handlePrint}
			/>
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
					<TabsList className='bg-card/85 sticky top-27 left-0 my-1 w-fit max-w-[calc(100vw-var(--spacing)*2)] backdrop-blur not-md:w-full md:mx-auto print:hidden'>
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
					<PreviewInfoTab
						canEdit={canEdit}
						data={data}
						hasSpd={hasSpd}
						onSelectTab={setTabActive}
						overlapItems={overlapItems}
					/>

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

			<PreviewPrintSettingsSheet
				autoFitEnabled={autoFitEnabled}
				autoFitResult={autoFitResult}
				fontFamily={fontFamily}
				fontSize={fontSize}
				lineHeight={lineHeight}
				margin={margin}
				onFontFamilyChange={setFontFamily}
				onFontSizeChange={setFontSize}
				onLineHeightChange={setLineHeight}
				onOpenChange={setIsSheetOpen}
				onPaperSizeChange={handlePaperSizeChange}
				onPrint={handlePrint}
				onResetMargins={handleResetMargins}
				onScaleChange={setScale}
				onToggleAutoFit={handleToggleAutoFit}
				onUpdateMargin={updateMargin}
				open={isSheetOpen}
				paperSize={paperSize}
				scale={scale}
				tabActive={tabActive}
			/>
		</>
	);
};
