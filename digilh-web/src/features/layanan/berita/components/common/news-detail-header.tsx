import {
	ArrowLeftIcon,
	BookOpenIcon,
	Building2Icon,
	CalendarIcon,
	CheckIcon,
	ClockIcon,
	CopyIcon,
	EyeIcon,
	PrinterIcon,
	Share2Icon,
	SparklesIcon
} from 'lucide-react';

import { Link } from '@/shared/components/ui/link';
import { Badge } from '@/shared/components/ui/shadcn/badge';
import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbPage,
	BreadcrumbSeparator
} from '@/shared/components/ui/shadcn/breadcrumb';
import { Button } from '@/shared/components/ui/shadcn/button';
import { cn } from '@/shared/utils/css';
import type { Berita } from '../../types';
import type { FontSizeScale } from '../../utils';

type NewsDetailHeaderProps = {
	data: Berita;
	authorName: string;
	formattedDate: string;
	shortDate: string;
	readTimeLabel: string;
	fontSize: FontSizeScale;
	copied: boolean;
	onFontSizeChange: (size: FontSizeScale) => void;
	onCopyLink: () => void;
	onNativeShare: () => void;
	onPrint: () => void;
};

export const NewsDetailHeader = ({
	data,
	authorName,
	formattedDate,
	shortDate,
	readTimeLabel,
	fontSize,
	copied,
	onFontSizeChange,
	onCopyLink,
	onNativeShare,
	onPrint
}: NewsDetailHeaderProps) => {
	return (
		<div className='border-border/60 via-muted/40 to-background dark:via-muted/10 dark:to-background border-b bg-linear-to-b from-emerald-950/6 pt-6 pb-8 md:pt-10 md:pb-12 dark:from-emerald-950/25 print:p-0'>
			<div className='layout-content mx-auto px-4 sm:px-6'>
				{/* Top Bar: Back Button & Breadcrumb */}
				<div className='mb-6 flex flex-wrap items-center justify-between gap-4 print:hidden'>
					<Breadcrumb>
						<BreadcrumbList className='text-xs sm:text-sm'>
							<BreadcrumbItem>
								<BreadcrumbLink render={<Link href='/' prefetch={true} />}>Beranda</BreadcrumbLink>
							</BreadcrumbItem>
							<BreadcrumbSeparator />
							<BreadcrumbItem>
								<BreadcrumbLink render={<Link href='/berita' prefetch={true} />}>Berita</BreadcrumbLink>
							</BreadcrumbItem>
							{data.kategori && (
								<>
									<BreadcrumbSeparator />
									<BreadcrumbItem>
										<BreadcrumbLink
											render={
												<Link
													href={`/berita?kategoriId=${encodeURIComponent(data.kategori.id)}`}
													prefetch={true}
												/>
											}
										>
											{data.kategori.nama}
										</BreadcrumbLink>
									</BreadcrumbItem>
								</>
							)}
							<BreadcrumbSeparator className='hidden sm:inline-flex' />
							<BreadcrumbItem className='hidden sm:inline-flex'>
								<BreadcrumbPage className='max-w-56 truncate font-medium lg:max-w-xs'>
									{data.judul}
								</BreadcrumbPage>
							</BreadcrumbItem>
						</BreadcrumbList>
					</Breadcrumb>

					<Button
						className='h-8 rounded-full text-xs'
						nativeButton={false}
						render={<Link href='/berita' prefetch={true} />}
						size='sm'
						variant='outline'
					>
						<ArrowLeftIcon className='mr-1.5 size-3.5' />
						Kembali ke Indeks Berita
					</Button>
				</div>

				{/* Category & Headline Badges */}
				<div className='mb-4 flex flex-wrap items-center gap-2.5'>
					{data.kategori && (
						<Link href={`/berita?kategoriId=${encodeURIComponent(data.kategori.id)}`} prefetch={true}>
							<Badge
								className='rounded-full border-emerald-700/25 px-3.5 py-1 text-xs font-semibold tracking-wide shadow-2xs transition-colors not-print:bg-emerald-800 not-print:text-white hover:bg-emerald-900 not-print:dark:bg-emerald-700 dark:hover:bg-emerald-600'
								variant='default'
							>
								{data.kategori.nama}
							</Badge>
						</Link>
					)}
					{data.apakahHeadline && (
						<Badge className='rounded-full bg-amber-500 px-3 py-1 text-xs font-semibold shadow-2xs not-print:text-white'>
							<SparklesIcon className='mr-1 size-3' />
							Liputan Utama
						</Badge>
					)}
					<span className='not-print:text-muted-foreground hidden items-center gap-1.5 text-xs sm:inline-flex'>
						<span>•</span>
						<BookOpenIcon className='size-3.5 not-print:text-emerald-700 not-print:dark:text-emerald-400' />
						<span>Berita</span>
					</span>
				</div>

				{/* Main Editorial Title */}
				<h1 className='not-print:text-foreground max-w-4xl text-2xl leading-tight font-extrabold tracking-tight sm:text-4xl lg:text-[2.65rem] lg:leading-[1.18]'>
					{data.judul}
				</h1>

				{/* Executive Summary / Lead Paragraph */}
				{data.ringkasan && (
					<p className='not-print:text-muted-foreground mt-4 max-w-3xl text-base leading-relaxed font-normal sm:text-lg'>
						{data.ringkasan}
					</p>
				)}

				{/* Author Metadata & Reader Action Toolbar */}
				<div className='border-border/70 mt-6 flex flex-col justify-between gap-4 border-t pt-5 sm:flex-row sm:items-center'>
					{/* Author & Date Info */}
					<div className='flex items-center gap-3.5'>
						<div className='flex size-11 shrink-0 items-center justify-center rounded-full border border-emerald-800/20 bg-emerald-100/80 shadow-2xs not-print:text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-950/80 not-print:dark:text-emerald-300'>
							<Building2Icon className='size-5' />
						</div>
						<div className='space-y-0.5'>
							<div className='flex flex-wrap items-center gap-2'>
								<span className='not-print:text-foreground text-sm font-bold'>{authorName}</span>
								<span className='rounded-md bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-semibold not-print:text-emerald-800 not-print:dark:text-emerald-300'>
									Terverifikasi
								</span>
							</div>
							<div className='not-print:text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 text-xs'>
								<span className='flex items-center gap-1'>
									<CalendarIcon className='size-3.5 not-print:text-emerald-700 not-print:dark:text-emerald-400' />
									<time dateTime={data.publishedAt || data.createdAt}>{formattedDate || shortDate}</time>
								</span>
								<span>•</span>
								<span className='flex items-center gap-1'>
									<ClockIcon className='size-3.5' />
									<span>{readTimeLabel}</span>
								</span>
								<span>•</span>
								<span className='flex items-center gap-1'>
									<EyeIcon className='size-3.5' />
									<span>{(data.views || 0).toLocaleString('id-ID')} tayangan</span>
								</span>
							</div>
						</div>
					</div>

					{/* Reader Interactive Controls (Font Size, Share, Print) */}
					<div className='flex flex-wrap items-center gap-2 print:hidden'>
						{/* Font Size Switcher */}
						<fieldset
							aria-label='Ukuran teks artikel'
							className='border-border/80 bg-card inline-flex items-center rounded-lg border p-0.5 shadow-2xs'
						>
							<button
								aria-label='Teks kecil'
								className={cn(
									'rounded-md px-2 py-1 text-xs font-semibold transition-colors',
									fontSize === 'sm'
										? 'bg-emerald-800 not-print:text-white not-print:dark:bg-emerald-700'
										: 'not-print:text-muted-foreground hover:text-foreground'
								)}
								onClick={() => onFontSizeChange('sm')}
								title='Ukuran Teks Kecil'
								type='button'
							>
								A-
							</button>
							<button
								aria-label='Teks normal'
								className={cn(
									'rounded-md px-2 py-1 text-xs font-semibold transition-colors',
									fontSize === 'base'
										? 'bg-emerald-800 not-print:text-white not-print:dark:bg-emerald-700'
										: 'not-print:text-muted-foreground hover:text-foreground'
								)}
								onClick={() => onFontSizeChange('base')}
								title='Ukuran Teks Standar'
								type='button'
							>
								A
							</button>
							<button
								aria-label='Teks besar'
								className={cn(
									'rounded-md px-2 py-1 text-xs font-semibold transition-colors',
									fontSize === 'lg'
										? 'bg-emerald-800 not-print:text-white not-print:dark:bg-emerald-700'
										: 'not-print:text-muted-foreground hover:text-foreground'
								)}
								onClick={() => onFontSizeChange('lg')}
								title='Ukuran Teks Besar'
								type='button'
							>
								A+
							</button>
						</fieldset>

						<Button className='h-8 gap-1.5 text-xs' onClick={onCopyLink} size='sm' variant='outline'>
							{copied ? (
								<CheckIcon className='size-3.5 not-print:text-emerald-600' />
							) : (
								<CopyIcon className='size-3.5' />
							)}
							<span>{copied ? 'Tersalin' : 'Salin Tautan'}</span>
						</Button>

						<Button className='h-8 gap-1.5 text-xs' onClick={onNativeShare} size='sm' variant='outline'>
							<Share2Icon className='size-3.5' />
							<span className='hidden sm:inline'>Bagikan</span>
						</Button>

						<Button
							aria-label='Cetak Berita'
							className='h-8 w-8'
							onClick={onPrint}
							size='icon'
							title='Cetak Berita'
							variant='outline'
						>
							<PrinterIcon className='size-3.5' />
						</Button>
					</div>
				</div>
			</div>
		</div>
	);
};
