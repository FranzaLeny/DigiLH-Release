'use client';

import { ArrowLeftIcon, PrinterIcon } from 'lucide-react';
import QRCode from 'qrcode';
import { useCallback, useEffect, useRef, useState } from 'react';

import { useGetKopSuratDetail } from '@/features/umum/kop-surat/hooks';
import { useGetPegawaiDetail } from '@/features/umum/pegawai/hooks';
import { Link } from '@/shared/components/ui/link';
import { Button } from '@/shared/components/ui/shadcn/button';
import { type AutoFitResult, measureAndCalculateAutoFit } from '@/shared/utils/auto-fit-print';
import { formatCSSPage, formatCSSVariable, PAPER_SIZES } from '@/shared/utils/print-css';
import { PATHNAME } from '../../constants';
import type { SuratMasuk } from '../../types';
import { PreviewDisposisi } from './preview-disposisi';
import {
	DEFAULT_SURAT_MASUK_PRINT_SETTINGS,
	PrintSettingsDialog,
	type SuratMasukPrintSettings
} from './print-settings-dialog';

type DisposisiContainerProps = { data: SuratMasuk };

export const DisposisiContainer = ({ data }: DisposisiContainerProps) => {
	const [settings, setSettings] = useState<SuratMasukPrintSettings>(
		DEFAULT_SURAT_MASUK_PRINT_SETTINGS
	);
	const [autoFitResult, setAutoFitResult] = useState<AutoFitResult | null>(null);
	const [qrCodeUrl, setQrCodeUrl] = useState<string>('');
	const [printOrigin, setPrintOrigin] = useState<string>('');

	const contentRef = useRef<HTMLDivElement | null>(null);
	const isAutoFittingRef = useRef(false);

	const { data: defaultKop } = useGetKopSuratDetail({ id: 'default', skpdId: data.skpdId });
	const { data: selectedKop } = useGetKopSuratDetail(
		{ id: settings.kopSuratId, skpdId: data.skpdId },
		{ enabled: Boolean(settings.kopSuratId) }
	);
	const { data: selectedPegawai } = useGetPegawaiDetail(settings.pegawaiId || '', undefined, {
		enabled: Boolean(settings.pegawaiId)
	});

	const effectiveKop = settings.kopSuratId ? selectedKop : defaultKop;
	const paper = PAPER_SIZES[settings.paperSize];
	const halfPaperHeightMm = paper.height / 2;

	useEffect(() => {
		if (typeof window === 'undefined') return;
		setPrintOrigin(window.location.origin);
		const disposisiUrl = window.location.href;
		QRCode.toDataURL(disposisiUrl, { width: 120, margin: 1 })
			.then((url) => setQrCodeUrl(url))
			.catch(() => setQrCodeUrl(''));
	}, []);

	const runAutoFit = useCallback(() => {
		if (!settings.autoFit || !contentRef.current || isAutoFittingRef.current) return;

		isAutoFittingRef.current = true;
		try {
			const marginMm = settings.marginCm * 10;
			const result = measureAndCalculateAutoFit(contentRef.current, {
				marginTop: marginMm,
				marginBottom: marginMm,
				paperHeightMm: halfPaperHeightMm,
				paperWidthMm: paper.width,
				fontFamily: settings.fontFamily,
				paddingVertical: `${settings.paddingVertical}px`,
				paddingHorizontal: `${settings.paddingHorizontal}px`,
				defaultLineHeight: 1.5,
				minLineHeight: 1.0,
				lineHeightStep: 0.1,
				defaultFontSize: 12,
				minFontSize: 10,
				fontStep: 0.25
			});
			setAutoFitResult(result);
		} finally {
			requestAnimationFrame(() => {
				isAutoFittingRef.current = false;
			});
		}
	}, [
		settings.autoFit,
		settings.marginCm,
		settings.fontFamily,
		settings.paddingVertical,
		settings.paddingHorizontal,
		halfPaperHeightMm,
		paper.width
	]);

	const setRef = useCallback(
		(node: HTMLDivElement | null) => {
			if (node) {
				contentRef.current = node;
				if (settings.autoFit) {
					requestAnimationFrame(() => {
						runAutoFit();
					});
				}
			}
		},
		[settings.autoFit, runAutoFit]
	);

	// biome-ignore lint/correctness/useExhaustiveDependencies: Re-run auto-fit when rendered content changes
	useEffect(() => {
		if (!settings.autoFit) {
			setAutoFitResult(null);
			return;
		}
		const rafId = requestAnimationFrame(() => {
			runAutoFit();
		});
		return () => cancelAnimationFrame(rafId);
	}, [settings.autoFit, runAutoFit, effectiveKop, selectedPegawai, qrCodeUrl, data]);

	useEffect(() => {
		if (!settings.autoFit || !contentRef.current) return;
		let rafId: number | null = null;
		const observer = new ResizeObserver(() => {
			if (rafId) cancelAnimationFrame(rafId);
			rafId = requestAnimationFrame(() => {
				runAutoFit();
			});
		});
		observer.observe(contentRef.current);
		return () => {
			observer.disconnect();
			if (rafId) cancelAnimationFrame(rafId);
		};
	}, [settings.autoFit, runAutoFit]);

	const effectiveMarginMm = settings.marginCm * 10;
	const effectiveFontSize =
		settings.autoFit && autoFitResult ? autoFitResult.fontSize : settings.fontSize;
	const effectiveLineHeight =
		settings.autoFit && autoFitResult ? autoFitResult.lineHeight : settings.lineHeight;
	const effectiveZoom = settings.autoFit && autoFitResult ? autoFitResult.zoom : settings.zoom;

	const cssPage = formatCSSPage({
		marginTop: effectiveMarginMm,
		marginBottom: effectiveMarginMm,
		marginLeft: effectiveMarginMm,
		marginRight: effectiveMarginMm,
		paperHeight: halfPaperHeightMm,
		paperWidth: paper.width,
		zoom: effectiveZoom
	});

	const cssVariables = formatCSSVariable({
		fontFamily: settings.fontFamily,
		fontSize: effectiveFontSize,
		lineHeight: effectiveLineHeight,
		paddingHorizontal: settings.paddingHorizontal,
		paddingVertical: settings.paddingVertical,
		zoom: effectiveZoom
	});

	const displaySettings: SuratMasukPrintSettings = settings.autoFit
		? {
				...settings,
				fontSize: effectiveFontSize,
				lineHeight: effectiveLineHeight,
				zoom: effectiveZoom
			}
		: settings;

	return (
		<>
			<section className='sticky top-13 z-51 print:hidden'>
				<div className='bg-card flex flex-wrap items-center justify-between gap-2 rounded-lg border p-2 shadow-xs print:hidden'>
					<Button nativeButton={false} render={<Link href={PATHNAME} />} variant='outline'>
						<ArrowLeftIcon className='mr-2 size-4' />
						Kembali
					</Button>
					<div className='flex flex-wrap items-center gap-2'>
						<PrintSettingsDialog
							mode='disposisi'
							onApply={setSettings}
							settings={displaySettings}
							skpdId={data.skpdId}
						/>
						<Button onClick={() => window.print()} type='button'>
							<PrinterIcon className='mr-2 size-4' />
							Cetak Lembar Disposisi
						</Button>
					</div>
				</div>
			</section>
			<section className='not-print:min-w-max' style={cssVariables}>
				<style>{cssPage}</style>
				<div
					className='flat not-print:bg-muted not-print:text-card-foreground mx-auto w-fit min-w-fit border-red-500 bg-clip-padding not-print:max-w-full not-print:overflow-auto not-print:rounded-md not-print:border not-print:border-dotted not-print:shadow print:p-0! [&_.zoom-print]:border-dashed [&_.zoom-print]:border-green-500 not-print:[&_.zoom-print]:border'
					style={{ padding: `${effectiveMarginMm}mm` }}
				>
					<div className='print-container' suppressHydrationWarning>
						<PreviewDisposisi
							className='zoom-print'
							data={data}
							kopSurat={effectiveKop}
							penandatangan={{ ...selectedPegawai, lokasiTtd: settings.lokasiTtd }}
							printOrigin={printOrigin}
							qrCodeUrl={qrCodeUrl}
							ref={setRef}
						/>
					</div>
				</div>
			</section>
		</>
	);
};
