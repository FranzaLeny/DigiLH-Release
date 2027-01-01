import {
	CheckIcon,
	CopyIcon,
	DownloadIcon,
	FileTextIcon,
	Maximize2Icon,
	NewspaperIcon,
	QuoteIcon,
	Share2Icon,
	TagIcon,
	UserIcon
} from 'lucide-react';

import { ImageStorage } from '@/shared/components/ui/image';
import { Link } from '@/shared/components/ui/link';
import { Badge } from '@/shared/components/ui/shadcn/badge';
import { Button } from '@/shared/components/ui/shadcn/button';
import { cn } from '@/shared/utils/css';
import { sanitizeHtml } from '@/shared/utils/sanitize-html';
import type { Berita } from '../../types';
import type { TocItem } from '../../utils';
import { NewsDetailToc } from './news-detail-toc';

type NewsDetailContentProps = {
	data: Berita;
	htmlContent: string;
	tocItems: TocItem[];
	proseSizeClass: string;
	attachmentUrl: string | null;
	authorName: string;
	copied: boolean;
	onOpenLightbox: () => void;
	onShareWhatsApp: () => void;
	onCopyLink: () => void;
};

export const NewsDetailContent = ({
	data,
	htmlContent,
	tocItems,
	proseSizeClass,
	attachmentUrl,
	authorName,
	copied,
	onOpenLightbox,
	onShareWhatsApp,
	onCopyLink
}: NewsDetailContentProps) => {
	return (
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
								onClick={onOpenLightbox}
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
					<NewsDetailToc tocItems={tocItems} variant='mobile' />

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
										className='rounded-full px-3 py-1 text-xs transition-colors hover:border-emerald-700 hover:bg-emerald-50 hover:text-emerald-900 dark:hover:border-emerald-500 dark:hover:bg-emerald-950 dark:hover:text-emerald-300'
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
								onClick={onShareWhatsApp}
								size='sm'
								type='button'
							>
								<Share2Icon className='mr-1.5 size-3.5' />
								WhatsApp
							</Button>
							<Button
								className='text-xs font-semibold'
								onClick={onCopyLink}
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
								Kabupaten Lembata. Seluruh informasi dapat dipertanggungjawabkan sesuai standar keterbukaan
								informasi publik.
							</p>
						</div>
					</div>
				</div>
			</article>
		</div>
	);
};
