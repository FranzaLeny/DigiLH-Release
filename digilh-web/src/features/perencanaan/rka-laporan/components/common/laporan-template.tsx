'use client';

import { FileTextIcon, PrinterIcon, SettingsIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import { Button } from '@/shared/components/ui/shadcn/button';
import { Spinner } from '@/shared/components/ui/shadcn/spinner';
import { useIsMobile } from '@/shared/hooks/use-mobile';
import { formatCSSPage, formatCSSVariable } from '@/shared/utils/print-css';
import { useReportSettings } from '../../hooks';

type LaporanTemplateProps = {
	isPreviewDisabled: boolean;
	canPrint: boolean;
	onPreview: () => void;
	onPrint: () => void;
	showReport: boolean;
	isFetching: boolean;
	hasData: boolean;
	errorMessage?: string;
	loadingText?: string;
	isLandscape?: boolean;
	tollbar?: ReactNode;
	children: ReactNode;
	// isRka: boolean;
};

export const LaporanTemplate = ({
	isPreviewDisabled,
	canPrint,
	onPreview,
	showReport,
	onPrint,
	isFetching,
	hasData,
	loadingText = 'Memuat data laporan...',
	children,
	isLandscape: propsIsLandscape,
	errorMessage,
	tollbar
}: LaporanTemplateProps) => {
	const { setOpenSetting, settings } = useReportSettings();
	const isMobile = useIsMobile();
	const isLandscape =
		typeof propsIsLandscape === 'boolean' ? propsIsLandscape : settings.showAs === 'perubahan';

	return (
		<>
			<section className='sticky top-26 left-0 flex w-full justify-center print:hidden'>
				<div className='mx-auto flex flex-wrap items-center justify-center gap-2 *:backdrop-blur'>
					{tollbar}
					<Button
						className='cursor-pointer'
						onClick={() => setOpenSetting(true)}
						size={isMobile ? 'icon' : 'default'}
						variant='outline'
					>
						<SettingsIcon className='size-4' />
						<span className='not-md:hidden'>Pengaturan</span>
					</Button>

					<Button disabled={isPreviewDisabled} onClick={onPreview} size={isMobile ? 'icon' : 'default'}>
						<FileTextIcon className='size-4' />
						<span className='not-md:hidden'>Tampilkan</span>
					</Button>

					<Button disabled={!canPrint} onClick={onPrint} size={isMobile ? 'icon' : 'default'}>
						<PrinterIcon className='size-4' />
						<span className='not-md:hidden'>Cetak</span>
					</Button>
				</div>
			</section>

			<section className='mx-auto min-h-fit min-w-full not-print:pb-12'>
				{isFetching && (
					<div className='text-muted-foreground flex flex-col items-center justify-center gap-3 py-32 print:hidden'>
						<Spinner className='text-primary size-8' />
						<p className='animate-pulse text-sm font-medium'>{loadingText}</p>
					</div>
				)}

				{!showReport && !isFetching && (
					<div className='flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-8 py-24 text-center print:hidden'>
						<FileTextIcon />
						<p className='text-muted-foreground text-sm font-medium'>
							Silakan tentukan filter di atas dan klik "Tampilkan Data" untuk memuat laporan
						</p>
					</div>
				)}

				{showReport && !isFetching && !hasData && !errorMessage && (
					<div className='flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-red-200 bg-red-50/10 px-8 py-24 text-center text-red-500 print:hidden'>
						<FileTextIcon className='size-12 opacity-60' />
						<p className='text-sm font-semibold'>Tidak ada data laporan yang ditemukan</p>
						<p className='text-muted-foreground text-xs'>
							Pastikan filter SKPD dan parameter lainnya sudah sesuai
						</p>
					</div>
				)}

				{showReport && !isFetching && errorMessage && (
					<div className='flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-red-200 bg-red-50/10 px-8 py-24 text-center text-red-500 print:hidden'>
						<FileTextIcon className='size-12 opacity-60' />
						<p className='text-sm font-semibold'>Gagal memuat data laporan</p>
						<p className='text-muted-foreground text-xs'>{errorMessage}</p>
					</div>
				)}

				{showReport && !isFetching && hasData && (
					<div
						className='fade-in slide-in-from-bottom-3 animate-in duration-500'
						style={formatCSSVariable(settings)}
					>
						<style>{formatCSSPage(settings, isLandscape)}</style>
						{children}
					</div>
				)}
			</section>
		</>
	);
};
