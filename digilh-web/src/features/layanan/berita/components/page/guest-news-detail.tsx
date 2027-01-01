'use client';

import { generateHTML } from '@tiptap/html';
import StarterKit from '@tiptap/starter-kit';
import { ArrowRightIcon } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/shared/components/ui/button';
import { ImageStorage } from '@/shared/components/ui/image';
import { Link } from '@/shared/components/ui/link';
import { Badge } from '@/shared/components/ui/shadcn/badge';
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle
} from '@/shared/components/ui/shadcn/dialog';
import { Progress } from '@/shared/components/ui/shadcn/progress';
import { formatFullDate, formatLongDate } from '@/shared/utils/date';
import { getStorageUrl } from '@/shared/utils/storage';
import type { Berita, BeritaListItem } from '../../types';
import { extractPlainText, type FontSizeScale, slugifyHeading, type TocItem } from '../../utils';
import { BeritaCard } from '../common/berita-card';
import { NewsDetailContent } from '../common/news-detail-content';
import { NewsDetailHeader } from '../common/news-detail-header';
import { NewsDetailSidebar } from '../common/news-detail-sidebar';

type GuestNewsDetailPageProps = {
	data: Berita;
	popularNews?: BeritaListItem[];
	relatedNews?: BeritaListItem[];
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
		<div className='bg-background print-content-color relative min-h-screen not-print:pb-16'>
			{/* Top Reading Progress Bar */}
			<Progress
				aria-hidden='true'
				className='[&_[data-slot=progress-track]]:bg-muted/40 fixed top-0 right-0 left-0 z-50 gap-0 print:hidden [&_[data-slot=progress-indicator]]:bg-linear-to-r [&_[data-slot=progress-indicator]]:from-emerald-700 [&_[data-slot=progress-indicator]]:via-emerald-500 [&_[data-slot=progress-indicator]]:to-teal-400 [&_[data-slot=progress-indicator]]:duration-150 [&_[data-slot=progress-indicator]]:ease-out [&_[data-slot=progress-track]]:h-1 [&_[data-slot=progress-track]]:rounded-none'
				value={scrollProgress}
			/>

			<NewsDetailHeader
				authorName={authorName}
				copied={copied}
				data={data}
				fontSize={fontSize}
				formattedDate={formattedDate}
				onCopyLink={handleCopyLink}
				onFontSizeChange={setFontSize}
				onNativeShare={handleNativeShare}
				onPrint={handlePrint}
				readTimeLabel={readTimeLabel}
				shortDate={shortDate}
			/>

			{/* Main 2-Column Editorial Content Area */}
			<div className='layout-content mx-auto mt-8 px-4 sm:px-6 lg:mt-10 print:m-0 print:p-0'>
				<div className='grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10'>
					<NewsDetailContent
						attachmentUrl={attachmentUrl}
						authorName={authorName}
						copied={copied}
						data={data}
						htmlContent={htmlContent}
						onCopyLink={handleCopyLink}
						onOpenLightbox={() => setIsLightboxOpen(true)}
						onShareWhatsApp={handleShareWhatsApp}
						proseSizeClass={proseSizeClass}
						tocItems={tocItems}
					/>

					<NewsDetailSidebar popularNews={popularNews} tocItems={tocItems} />
				</div>

				{/* Related / Latest News Section at Bottom */}
				{relatedNews.length > 0 && (
					<section
						aria-labelledby='related-news-heading'
						className='border-border/70 mt-14 border-t pt-12 print:hidden'
					>
						<div className='mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end'>
							<div>
								<Badge
									className='mb-2 rounded-4xl border border-emerald-800/20 bg-emerald-50 px-3 py-1 text-xs font-medium tracking-normal text-emerald-900 normal-case dark:border-emerald-500/30 dark:bg-emerald-950/60 dark:text-emerald-300'
									variant='default'
								>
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
