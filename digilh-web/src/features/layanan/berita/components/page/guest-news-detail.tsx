'use client';

import { generateHTML } from '@tiptap/html';
import StarterKit from '@tiptap/starter-kit';
import {
	ArrowLeftIcon,
	ArrowRightIcon,
	BookOpenIcon,
	Building2Icon,
	CalendarIcon,
	CheckIcon,
	ClockIcon,
	CopyIcon,
	DownloadIcon,
	EyeIcon,
	FileTextIcon,
	FlameIcon,
	ListTreeIcon,
	Maximize2Icon,
	NewspaperIcon,
	PrinterIcon,
	QuoteIcon,
	Share2Icon,
	SparklesIcon,
	TagIcon,
	UserIcon
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

import { ImageStorage } from '@/shared/components/ui/image';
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
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle
} from '@/shared/components/ui/shadcn/dialog';
import { cn } from '@/shared/utils/css';
import { formatFullDate, formatLongDate } from '@/shared/utils/date';
import { sanitizeHtml } from '@/shared/utils/sanitize-html';
import { getStorageUrl } from '@/shared/utils/storage';
import type { Berita, BeritaListItem } from '../../types';
import { BeritaCard } from '../common/berita-card';

type GuestNewsDetailPageProps = {
	data: Berita;
	popularNews?: BeritaListItem[];
	relatedNews?: BeritaListItem[];
};

type TocItem = { id: string; text: string; level: number };

type FontSizeScale = 'sm' | 'base' | 'lg';

const extractPlainText = (node: unknown): string => {
	if (!node || typeof node !== 'object') return '';
	const record = node as Record<string, unknown>;
	let text = typeof record.text === 'string' ? record.text : '';
	if (Array.isArray(record.content)) {
		text += ` ${record.content.map(extractPlainText).join(' ')}`;
	}
	return text;
};

const slugifyHeading = (text: string, index: number): string => {
	const cleaned = text
		.toLowerCase()
		.replace(/[^a-z0-9\s-]/g, '')
		.trim()
		.replace(/\s+/g, '-');
	return cleaned ? `section-${cleaned}-${index}` : `section-${index}`;
};

export const GuestNewsDetailPage = ({
	data,
	popularNews = [],
	relatedNews = []
}: GuestNewsDetailPageProps) => {
	const [scrollProgress, setScrollProgress] = useState(0);
	const [fontSize, setFontSize] = useState<FontSizeScale>('base');
	const [copied, setCopied] = useState(false);
	const [isLightboxOpen, setIsLightboxOpen] = useState(false);

	useEffect(() => {
		const handleScroll = () => {
			const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
			if (totalHeight <= 0) {
				setScrollProgress(0);
				return;
			}
			const currentProgress = Math.min(100, Math.max(0, (window.scrollY / totalHeight) * 100));
			setScrollProgress(currentProgress);
		};

		window.addEventListener('scroll', handleScroll, { passive: true });
		handleScroll();
		return () => window.removeEventListener('scroll', handleScroll);
	}, []);

	const { htmlContent, tocItems, estimatedReadMinutes } = useMemo(() => {
		let rawHtml = '';
		if (data.konten) {
			try {
				rawHtml = generateHTML(data.konten, [StarterKit]);
			} catch {
				rawHtml = '';
			}
		}

		const toc: TocItem[] = [];
		let headingIndex = 0;

		const processedHtml = rawHtml.replace(
			/<h([1-3])([^>]*)>(.*?)<\/h\1>/gi,
			(_match, levelStr, attrs, innerHtml) => {
				const level = Number(levelStr);
				const plainText = innerHtml.replace(/<[^>]+>/g, '').trim();
				if (!plainText) return _match;
				const id = slugifyHeading(plainText, headingIndex++);
				toc.push({ id, text: plainText, level });
				return `<h${level}${attrs} id="${id}" class="scroll-mt-24">${innerHtml}</h${level}>`;
			}
		);

		const bodyText = extractPlainText(data.konten);
		const summaryWords = (data.ringkasan || '').trim().split(/\s+/).filter(Boolean).length;
		const contentWords = bodyText.trim().split(/\s+/).filter(Boolean).length;
		const totalWords = summaryWords + (contentWords || 150);
		const minutes = Math.max(1, Math.ceil(totalWords / 190));

		return { htmlContent: processedHtml, tocItems: toc, estimatedReadMinutes: minutes };
	}, [data.konten, data.ringkasan]);

	const formattedDate = formatFullDate(data.publishedAt || data.createdAt);
	const shortDate = formatLongDate(data.publishedAt || data.createdAt);
	const authorName = data.penulis || 'Tim Humas DLH Kabupaten Lembata';
	const readTimeLabel = data.waktuBaca || `${estimatedReadMinutes} menit baca`;
	const attachmentUrl = data.lampiran ? getStorageUrl(data.lampiran) : null;

	const handleCopyLink = async () => {
		try {
			const url = window.location.href;
			await navigator.clipboard.writeText(url);
			setCopied(true);
			toast.success('Tautan Disalin', {
				description: 'Tautan berita berhasil disalin ke papan klip.'
			});
			setTimeout(() => setCopied(false), 2500);
		} catch {
			toast.error('Gagal Menyalin', { description: 'Tidak dapat menyalin tautan secara otomatis.' });
		}
	};

	const handleShareWhatsApp = () => {
		const url = window.location.href;
		const text = `${data.judul} - Portal Resmi DLH Kabupaten Lembata\n${url}`;
		window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
	};

	const handleNativeShare = async () => {
		const url = window.location.href;
		if (navigator.share) {
			try {
				await navigator.share({ title: data.judul, text: data.ringkasan, url });
				return;
			} catch {
				// User cancelled or failed, fallback to copy
			}
		}
		await handleCopyLink();
	};

	const handlePrint = () => {
		window.print();
	};

	const proseSizeClass =
		fontSize === 'sm'
			? 'prose-sm sm:prose-base'
			: fontSize === 'lg'
				? 'prose-lg sm:prose-xl'
				: 'prose-base sm:prose-lg';

	return (
		<div className='bg-background relative min-h-screen not-print:pb-16 print:bg-white print:text-black'>
			{/* Top Reading Progress Bar */}
			<div
				aria-hidden='true'
				className='bg-muted/40 fixed top-0 right-0 left-0 z-50 h-1 w-full print:hidden'
			>
				<div
					className='h-full bg-linear-to-r from-emerald-700 via-emerald-500 to-teal-400 transition-all duration-150 ease-out'
					style={{ width: `${scrollProgress}%` }}
				/>
			</div>

			{/* Subtle Hero Backdrop Header */}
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
									onClick={() => setFontSize('sm')}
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
									onClick={() => setFontSize('base')}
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
									onClick={() => setFontSize('lg')}
									title='Ukuran Teks Besar'
									type='button'
								>
									A+
								</button>
							</fieldset>

							<Button className='h-8 gap-1.5 text-xs' onClick={handleCopyLink} size='sm' variant='outline'>
								{copied ? (
									<CheckIcon className='size-3.5 not-print:text-emerald-600' />
								) : (
									<CopyIcon className='size-3.5' />
								)}
								<span>{copied ? 'Tersalin' : 'Salin Tautan'}</span>
							</Button>

							<Button
								className='h-8 gap-1.5 text-xs'
								onClick={handleNativeShare}
								size='sm'
								variant='outline'
							>
								<Share2Icon className='size-3.5' />
								<span className='hidden sm:inline'>Bagikan</span>
							</Button>

							<Button
								aria-label='Cetak Berita'
								className='h-8 w-8'
								onClick={handlePrint}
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

			{/* Main 2-Column Editorial Content Area */}
			<div className='layout-content mx-auto mt-8 px-4 sm:px-6 lg:mt-10 print:m-0 print:p-0'>
				<div className='grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10'>
					{/* Left Column: Main Article (8 Cols) */}
					<div className='lg:col-span-8'>
						<article className='border-border/80 bg-card overflow-hidden rounded-2xl border shadow-2xs'>
							{/* Featured Cover Image with Lightbox Zoom */}
							{data.gambarSampul && (
								<figure className='border-border/60 bg-muted/30 border-b'>
									<div className='group relative aspect-video w-full overflow-hidden'>
										<ImageStorage
											alt={data.judul}
											className='h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]'
											height={675}
											src={data.gambarSampul}
											width={1200}
										/>
										<button
											aria-label='Perbesar gambar sampul'
											className='bg-background/85 not-print:text-foreground hover:bg-background absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium opacity-0 shadow-md backdrop-blur-md transition-opacity group-hover:opacity-100 focus:opacity-100 print:hidden'
											onClick={() => setIsLightboxOpen(true)}
											type='button'
										>
											<Maximize2Icon className='size-3.5' />
											<span>Perbesar Foto</span>
										</button>
									</div>
									{data.captionGambar && (
										<figcaption className='not-print:text-muted-foreground bg-muted/20 flex items-start gap-2 px-5 py-3 text-xs leading-relaxed italic sm:px-8'>
											<span className='font-semibold not-italic not-print:text-emerald-800 not-print:dark:text-emerald-400'>
												FOTO:
											</span>
											<span>{data.captionGambar}</span>
										</figcaption>
									)}
								</figure>
							)}

							{/* Article Body Wrapper */}
							<div className='p-6 sm:p-8 md:p-10'>
								{/* Highlighted Lead Box inside Article */}
								{data.ringkasan && (
									<div className='relative mb-8 overflow-hidden rounded-xl border border-emerald-800/20 bg-linear-to-br from-emerald-50/70 via-emerald-50/30 to-transparent p-5 dark:border-emerald-500/25 dark:from-emerald-950/35 dark:via-emerald-950/15'>
										<QuoteIcon className='pointer-events-none absolute -top-2 -right-2 size-16 rotate-12 text-emerald-800/8 dark:text-emerald-400/10' />
										<p className='text-foreground relative z-10 text-sm leading-relaxed font-medium italic sm:text-base'>
											{data.ringkasan}
										</p>
									</div>
								)}

								{/* Mobile Table of Contents (if headings exist) */}
								{tocItems.length > 0 && (
									<div className='border-border/80 bg-muted/25 mb-8 rounded-xl border p-4 lg:hidden print:hidden'>
										<div className='text-foreground mb-2.5 flex items-center gap-2 text-xs font-bold tracking-wide uppercase'>
											<ListTreeIcon className='size-4 text-emerald-700 dark:text-emerald-400' />
											<span>Daftar Isi Artikel</span>
										</div>
										<nav aria-label='Daftar isi artikel'>
											<ul className='space-y-1.5 text-xs'>
												{tocItems.map((item) => (
													<li
														className={cn(
															item.level === 3 && 'pl-3',
															'text-muted-foreground hover:text-emerald-700 dark:hover:text-emerald-400'
														)}
														key={item.id}
													>
														<a className='block py-0.5 transition-colors' href={`#${item.id}`}>
															• {item.text}
														</a>
													</li>
												))}
											</ul>
										</nav>
									</div>
								)}

								{/* Main Rendered TipTap HTML Content */}
								{htmlContent ? (
									<div
										className={cn(
											'print:*:text-black!',
											'prose dark:prose-invert text-foreground max-w-none leading-relaxed',
											'prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-foreground',
											'prose-h2:border-border/60 prose-h2:mt-8 prose-h2:mb-4 prose-h2:border-b prose-h2:pb-2',
											'prose-p:leading-[1.85] prose-p:text-foreground/90',
											'prose-a:font-semibold prose-a:text-emerald-700 prose-a:underline prose-a:underline-offset-4 hover:prose-a:text-emerald-800 dark:prose-a:text-emerald-400',
											'prose-blockquote:rounded-r-xl prose-blockquote:border-l-4 prose-blockquote:border-emerald-700 prose-blockquote:bg-emerald-50/40 prose-blockquote:px-5 prose-blockquote:py-2 prose-blockquote:font-medium prose-blockquote:not-italic dark:prose-blockquote:border-emerald-500 dark:prose-blockquote:bg-emerald-950/25',
											'prose-li:marker:text-emerald-700 dark:prose-li:marker:text-emerald-400',
											'prose-img:rounded-xl prose-img:border prose-img:shadow-sm',
											proseSizeClass
										)}
										/* biome-ignore lint/security/noDangerouslySetInnerHtml: TipTap sanitized HTML */
										dangerouslySetInnerHTML={{ __html: sanitizeHtml(htmlContent) }}
									/>
								) : (
									<div className='border-border flex flex-col items-center justify-center rounded-xl border border-dashed py-12 text-center'>
										<NewspaperIcon className='text-muted-foreground mb-2 size-8' />
										<p className='text-muted-foreground text-sm italic'>
											Naskah lengkap artikel sedang dalam proses pembaruan.
										</p>
									</div>
								)}

								{/* Official Attachment Download Box */}
								{attachmentUrl && (
									<div className='border-border/80 bg-muted/30 mt-8 flex flex-col justify-between gap-4 rounded-xl border p-4 sm:flex-row sm:items-center sm:p-5 print:hidden'>
										<div className='flex items-start gap-3.5'>
											<div className='flex size-10 shrink-0 items-center justify-center rounded-lg border border-emerald-800/20 bg-emerald-100 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-950 dark:text-emerald-300'>
												<FileTextIcon className='size-5' />
											</div>
											<div>
												<h3 className='text-foreground text-sm font-bold'>Dokumen Lampiran Siaran Pers</h3>
												<p className='text-muted-foreground text-xs'>
													Unduh salinan resmi dokumen pendukung terkait pemberitaan ini.
												</p>
											</div>
										</div>
										<Button
											className='shrink-0 bg-emerald-800 text-xs font-semibold text-white hover:bg-emerald-900 dark:bg-emerald-700'
											nativeButton={false}
											render={
												<Link href={attachmentUrl} prefetch={false} rel='noopener noreferrer' target='_blank' />
											}
											size='sm'
										>
											<DownloadIcon className='mr-1.5 size-3.5' />
											Unduh Lampiran
										</Button>
									</div>
								)}

								{/* Interactive Tags Footer */}
								{data.tags && data.tags.length > 0 && (
									<footer className='border-border/70 mt-10 flex flex-wrap items-center gap-2 border-t pt-6'>
										<span className='text-muted-foreground mr-1 inline-flex items-center gap-1.5 text-xs font-semibold'>
											<TagIcon className='size-3.5 text-emerald-700 dark:text-emerald-400' />
											Topik & Tagar:
										</span>
										{data.tags.map((tag) => (
											<Link href={`/berita?search=${encodeURIComponent(tag)}`} key={tag} prefetch={true}>
												<Badge
													className='cursor-pointer rounded-full px-3 py-1 text-xs transition-colors hover:border-emerald-700 hover:bg-emerald-50 hover:text-emerald-900 dark:hover:border-emerald-500 dark:hover:bg-emerald-950 dark:hover:text-emerald-300'
													variant='outline'
												>
													#{tag}
												</Badge>
											</Link>
										))}
									</footer>
								)}

								{/* Social Share & Action Banner */}
								<div className='border-border/80 bg-muted/20 mt-8 flex flex-col items-start justify-between gap-4 rounded-xl border p-4 sm:flex-row sm:items-center sm:p-5 print:hidden'>
									<div>
										<h3 className='text-foreground text-sm font-bold'>Bagikan Informasi Publik Ini</h3>
										<p className='text-muted-foreground text-xs'>
											Bantu sebarkan informasi kegiatan dan edukasi lingkungan hidup kepada masyarakat.
										</p>
									</div>
									<div className='flex flex-wrap items-center gap-2'>
										<Button
											className='bg-emerald-700 text-xs font-semibold text-white hover:bg-emerald-800'
											onClick={handleShareWhatsApp}
											size='sm'
											type='button'
										>
											<Share2Icon className='mr-1.5 size-3.5' />
											WhatsApp
										</Button>
										<Button
											className='text-xs font-semibold'
											onClick={handleCopyLink}
											size='sm'
											type='button'
											variant='outline'
										>
											{copied ? (
												<CheckIcon className='mr-1.5 size-3.5 text-emerald-600' />
											) : (
												<CopyIcon className='mr-1.5 size-3.5' />
											)}
											{copied ? 'Tautan Tersalin' : 'Salin URL'}
										</Button>
									</div>
								</div>

								{/* Official Publisher / Redaksi Credentials Card */}
								<div className='border-border/70 from-card to-muted/30 mt-6 flex flex-col gap-4 rounded-xl border bg-linear-to-r p-5 sm:flex-row sm:items-center'>
									<div className='flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-800 text-white shadow-xs dark:bg-emerald-700'>
										<UserIcon className='size-6' />
									</div>
									<div className='space-y-1'>
										<h4 className='text-foreground text-sm font-bold'>Diterbitkan oleh {authorName}</h4>
										<p className='text-muted-foreground text-xs leading-relaxed'>
											Pejabat Pengelola Informasi dan Dokumentasi (PPID) Pelaksana — Dinas Lingkungan Hidup
											Kabupaten Lembata. Seluruh informasi dapat dipertanggungjawabkan sesuai standar
											keterbukaan informasi publik.
										</p>
									</div>
								</div>
							</div>
						</article>
					</div>

					{/* Right Column: Sticky Editorial Sidebar (4 Cols) */}
					<aside className='space-y-6 lg:col-span-4 print:hidden'>
						<div className='sticky top-22 space-y-6'>
							{/* Auto Table of Contents Card (Desktop) */}
							{tocItems.length > 0 && (
								<div className='border-border/80 bg-card rounded-2xl border p-5 shadow-2xs'>
									<div className='border-border/60 mb-3.5 flex items-center gap-2 border-b pb-3'>
										<ListTreeIcon className='size-4 text-emerald-700 dark:text-emerald-400' />
										<h2 className='text-foreground text-sm font-bold tracking-tight'>
											Navigasi Pokok Bahasan
										</h2>
									</div>
									<nav aria-label='Daftar isi samping'>
										<ul className='space-y-2 text-xs'>
											{tocItems.map((item) => (
												<li key={item.id}>
													<a
														className={cn(
															'text-muted-foreground block border-l-2 border-transparent py-1 pl-3 leading-snug transition-colors hover:border-emerald-700 hover:text-emerald-800 dark:hover:text-emerald-400',
															item.level === 3 && 'ml-3 text-[11px]'
														)}
														href={`#${item.id}`}
													>
														{item.text}
													</a>
												</li>
											))}
										</ul>
									</nav>
								</div>
							)}

							{/* Popular News Widget */}
							{popularNews.length > 0 && (
								<div className='border-border/80 bg-card rounded-2xl border p-5 shadow-2xs'>
									<div className='border-border/60 mb-4 flex items-center justify-between border-b pb-3'>
										<div className='flex items-center gap-2'>
											<FlameIcon className='size-4 text-amber-500' />
											<h2 className='text-foreground text-sm font-bold tracking-tight'>Berita Terpopuler</h2>
										</div>
										<Badge className='text-[10px]' variant='secondary'>
											Terbanyak Dibaca
										</Badge>
									</div>

									<div className='divide-border/60 divide-y'>
										{popularNews.map((item, idx) => (
											<Link
												className='group flex items-start gap-3.5 py-3.5 first:pt-0 last:pb-0'
												href={`/berita/${item.slug}`}
												key={item.id}
												prefetch={true}
											>
												<span className='font-mono text-lg leading-none font-extrabold text-emerald-800/35 transition-colors group-hover:text-emerald-700 dark:text-emerald-400/35 dark:group-hover:text-emerald-400'>
													{String(idx + 1).padStart(2, '0')}
												</span>
												<div className='min-w-0 flex-1 space-y-1'>
													<h3 className='text-foreground line-clamp-2 text-xs leading-snug font-bold transition-colors group-hover:text-emerald-800 dark:group-hover:text-emerald-400'>
														{item.judul}
													</h3>
													<div className='text-muted-foreground flex items-center gap-2 text-[11px]'>
														{item.kategori && (
															<span className='font-medium text-emerald-800 dark:text-emerald-400'>
																{item.kategori.nama}
															</span>
														)}
														<span>•</span>
														<span className='flex items-center gap-1'>
															<EyeIcon className='size-3' />
															<span>{(item.views || 0).toLocaleString('id-ID')}</span>
														</span>
													</div>
												</div>
											</Link>
										))}
									</div>
								</div>
							)}

							{/* Public Information / Quick Portal CTA */}
							<div className='relative overflow-hidden rounded-2xl border border-emerald-800/25 bg-linear-to-br from-emerald-900 via-emerald-800 to-teal-900 p-6 text-white shadow-sm'>
								<div className='space-y-3'>
									<Badge className='border-white/20 bg-white/15 text-[10px] font-semibold text-white'>
										Layanan Masyarakat
									</Badge>
									<h3 className='text-base leading-snug font-bold'>
										Temukan Pencemaran atau Kerusakan Lingkungan?
									</h3>
									<p className='text-xs leading-relaxed text-emerald-100/90'>
										Sampaikan laporan atau pengaduan Anda secara daring melalui kanal resmi pengaduan
										masyarakat DLH Kabupaten Lembata.
									</p>
									<div className='pt-1'>
										<Button
											className='w-full bg-white text-xs font-bold text-emerald-950 hover:bg-emerald-50'
											nativeButton={false}
											render={<Link href='/lapor' prefetch={true} />}
											size='sm'
										>
											<span>Buat Pengaduan Sekarang</span>
											<ArrowRightIcon className='ml-1.5 size-3.5' />
										</Button>
									</div>
								</div>
							</div>
						</div>
					</aside>
				</div>

				{/* Related / Latest News Section at Bottom */}
				{relatedNews.length > 0 && (
					<section
						aria-labelledby='related-news-heading'
						className='border-border/70 mt-14 border-t pt-12 print:hidden'
					>
						<div className='mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end'>
							<div>
								<Badge className='mb-2' variant='success'>
									Rekomendasi Bacaan
								</Badge>
								<h2
									className='text-foreground text-xl font-bold tracking-tight sm:text-2xl'
									id='related-news-heading'
								>
									Berita & Liputan Terkait Lainnya
								</h2>
							</div>
							<Button
								className='w-fit text-xs font-semibold'
								nativeButton={false}
								render={<Link href='/berita' prefetch={true} scroll />}
								size='sm'
								variant='outline'
							>
								<span>Lihat Semua Berita</span>
								<ArrowRightIcon className='ml-1.5 size-3.5' />
							</Button>
						</div>

						<div className='grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3'>
							{relatedNews.map((item) => (
								<BeritaCard data={item} key={item.id} />
							))}
						</div>
					</section>
				)}
			</div>

			{/* Cover Image Lightbox Dialog */}
			{data.gambarSampul && (
				<Dialog onOpenChange={setIsLightboxOpen} open={isLightboxOpen}>
					<DialogContent className='max-w-4xl overflow-hidden p-2 sm:p-4'>
						<DialogHeader className='px-2 pt-1'>
							<DialogTitle className='line-clamp-1 text-sm font-semibold'>{data.judul}</DialogTitle>
						</DialogHeader>
						<div className='bg-muted relative aspect-video w-full overflow-hidden rounded-lg'>
							<ImageStorage
								alt={data.judul}
								className='h-full w-full object-contain'
								height={900}
								src={data.gambarSampul}
								width={1600}
							/>
						</div>
						{data.captionGambar && (
							<p className='text-muted-foreground px-2 pb-1 text-center text-xs italic'>
								{data.captionGambar}
							</p>
						)}
					</DialogContent>
				</Dialog>
			)}
		</div>
	);
};
