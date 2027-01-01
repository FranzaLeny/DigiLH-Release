import { ArrowRightIcon, DownloadIcon, FileTextIcon, InfoIcon } from 'lucide-react';
import { cacheTag } from 'next/cache';

import { getDokumenPublikList } from '@/features/layanan/dokumen-publik/service';
import type { DokumenPublikDetail } from '@/features/layanan/dokumen-publik/types';
import { Button } from '@/shared/components/ui/button';
import { Link } from '@/shared/components/ui/link';
import { Badge } from '@/shared/components/ui/shadcn/badge';
import { STATUS } from '@/shared/constants/status';

type DocumentsSectionProps = { badge?: string; title?: string; description?: string };

const populateData = (data: ResApiWithPagination<DokumenPublikDetail>) => {
	if (data?.items?.length) {
		const documents = data.items.map((doc) => ({
			id: doc.id,
			title: doc.judul,
			category: doc.kategori?.nama || 'Dokumen',
			fileNumber: doc.nomorDokumen || '-',
			year: doc.tahun,
			fileSize: doc.fileUkuran,
			downloadUrl: doc.fileUrl
		}));
		return { documents, hasMore: !!data.meta?.nextPage };
	}
	return { documents: null, hasMore: false };
};

export const DocumentsSection = async ({
	badge = 'Keterbukaan Informasi Publik',
	title = 'Dokumen & Informasi Publik',
	description = 'Akses terbuka untuk mengunduh regulasi lingkungan hidup daerah, standar operasional, formulir perizinan, dan laporan pertanggungjawaban kinerja dinas.'
}: DocumentsSectionProps = {}) => {
	'use cache';
	cacheTag('documents', 'dokumen_publik');

	const { documents } = await getDokumenPublikList({ status: STATUS.PUBLISHED, limit: 4 })
		.then(populateData)
		.catch(() => ({ documents: null, hasMore: false }));

	if (!documents) {
		return null;
	}
	return (
		<section
			aria-labelledby='documents-heading'
			className='border-border/40 bg-background w-full border-b py-14 md:py-20'
			id='documents'
		>
			<div className='layout-content mx-auto px-4 sm:px-6'>
				<div className='mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end'>
					<div className='text-center md:text-left'>
						<Badge
							className='mb-2 rounded-4xl border border-emerald-800/20 bg-emerald-50 px-3 py-1 text-xs font-medium tracking-normal text-emerald-900 normal-case dark:border-emerald-500/30 dark:bg-emerald-950/60 dark:text-emerald-300'
							variant='default'
						>
							{badge}
						</Badge>
						<h2
							className='text-foreground text-2xl font-bold tracking-tight sm:text-3xl'
							id='documents-heading'
						>
							{title}
						</h2>
						<p className='text-muted-foreground mt-2 max-w-2xl text-sm sm:text-base'>{description}</p>
					</div>

					<div className='hidden md:block'>
						<Button
							className='border-border bg-card text-foreground hover:bg-accent font-semibold'
							nativeButton={false}
							render={<Link href='/documents' prefetch={true} scroll />}
							size='sm'
							variant='outline'
						>
							<span>Lihat Semua Dokumen</span>
							<ArrowRightIcon className='ml-1.5 size-4' />
						</Button>
					</div>
				</div>

				{/* Documents List Cards */}
				<div className='space-y-3'>
					{documents.map((doc) => (
						<div
							className='border-border/70 bg-card flex flex-col justify-between gap-4 rounded-xl border p-4 transition-all duration-200 hover:border-emerald-800/50 hover:shadow-xs sm:flex-row sm:items-center sm:p-5'
							key={doc.id}
						>
							<div className='flex items-start gap-3.5'>
								<div className='flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-emerald-800/20 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-emerald-300'>
									<FileTextIcon className='h-5 w-5' />
								</div>
								<div>
									<div className='mb-1 flex flex-wrap items-center gap-2'>
										<span className='rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300'>
											{doc.category}
										</span>
										<span className='text-muted-foreground font-mono text-[11px]'>{doc.fileNumber}</span>
										<span className='text-border text-xs'>•</span>
										<span className='text-muted-foreground text-[11px]'>Tahun {doc.year}</span>
									</div>
									<h3 className='text-foreground text-sm leading-snug font-bold sm:text-base'>
										{doc.title}
									</h3>
								</div>
							</div>

							<div className='border-border/60 flex items-center justify-between gap-4 border-t pt-3 sm:border-t-0 sm:pt-0'>
								{doc.fileSize ? (
									<span className='text-muted-foreground font-mono text-xs'>{doc.fileSize}</span>
								) : null}
								{doc.downloadUrl ? (
									<Button
										aria-label={`Unduh File: ${doc.title}`}
										className='rounded-lg bg-emerald-800 text-xs font-semibold text-white hover:bg-emerald-900 dark:bg-emerald-700'
										nativeButton={false}
										render={
											<Link
												href={doc.downloadUrl}
												prefetch={false}
												rel='noopener noreferrer'
												target='_blank'
											/>
										}
										size='sm'
									>
										<DownloadIcon className='mr-1.5 h-3.5 w-3.5' />
										Unduh File
									</Button>
								) : null}
							</div>
						</div>
					))}
				</div>

				{/* Mobile "Lihat Semua" button */}
				<div className='mt-6 text-center md:hidden'>
					<Button
						className='w-full font-semibold'
						nativeButton={false}
						render={<Link href='/documents' prefetch={true} scroll />}
						variant='outline'
					>
						<span>Lihat Semua Dokumen</span>
						<ArrowRightIcon className='ml-1.5 size-4' />
					</Button>
				</div>

				{/* Notice Banner */}
				<div className='border-border/80 bg-muted/30 text-muted-foreground mt-8 flex items-center gap-3 rounded-xl border p-4 text-xs'>
					<InfoIcon className='h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400' />
					<p>
						Membutuhkan dokumen informasi publik lainnya? Sampaikan permohonan informasi resmi Anda
						melalui Pejabat Pengelola Informasi dan Dokumentasi (PPID) DLH Kabupaten Lembata.
					</p>
				</div>
			</div>
		</section>
	);
};
