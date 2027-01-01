'use client';

import {
	ChevronLeftIcon,
	ChevronRightIcon,
	DownloadIcon,
	FileTextIcon,
	InfoIcon,
	SearchIcon,
	XIcon
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import {
	useGetDokumenPublikList,
	useGetKategoriDokumenList
} from '@/features/layanan/dokumen-publik/hooks';
import { Button } from '@/shared/components/ui/button';
import { Link } from '@/shared/components/ui/link';
import { Badge } from '@/shared/components/ui/shadcn/badge';
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle
} from '@/shared/components/ui/shadcn/empty';
import { Input } from '@/shared/components/ui/shadcn/input';
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemMedia,
	ItemTitle
} from '@/shared/components/ui/shadcn/item';
import { Spinner } from '@/shared/components/ui/shadcn/spinner';
import { STATUS } from '@/shared/constants/status';

const getSafeExternalUrl = (rawUrl?: string | null): string => {
	if (!rawUrl) return '#';
	try {
		const parsed = new URL(rawUrl);
		return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.toString() : '#';
	} catch {
		return '#';
	}
};

export const GuestDocumentsPage = () => {
	const [search, setSearch] = useState('');
	const [debouncedSearch, setDebouncedSearch] = useState('');
	const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
	const [page, setPage] = useState(1);
	const limit = 12;

	useEffect(() => {
		const timer = setTimeout(() => {
			setDebouncedSearch(search.trim());
		}, 300);
		return () => clearTimeout(timer);
	}, [search]);

	const { data: kategoriList, isFetching: isFetchingKategori } = useGetKategoriDokumenList({
		status: STATUS.ACTIVE
	});

	const { data: dokumenData, isFetching: isFetchingDokumen } = useGetDokumenPublikList({
		status: STATUS.PUBLISHED,
		kategoriId: selectedCategoryId === 'all' ? undefined : selectedCategoryId,
		search: debouncedSearch || undefined,
		page,
		limit
	});

	const categories = useMemo(() => {
		const list = [{ id: 'all', nama: 'Semua Kategori' }];
		if (kategoriList?.items?.length) {
			list.push(...kategoriList.items.map((k) => ({ id: k.id, nama: k.nama })));
		}
		return list;
	}, [kategoriList]);

	const handleCategoryChange = (catId: string) => {
		setSelectedCategoryId(catId);
		setPage(1);
	};

	const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		setSearch(e.target.value);
		setPage(1);
	};

	const handleClearSearch = () => {
		setSearch('');
		setPage(1);
	};

	const totalPages = dokumenData?.meta?.totalPages || 1;
	const totalItems = dokumenData?.meta?.total ?? dokumenData?.items?.length ?? 0;

	return (
		<div className='min-h-[70vh] w-full py-10 md:py-16'>
			<div className='layout-content mx-auto px-4 sm:px-6'>
				{/* Page Header */}
				<div className='mb-8 text-center md:text-left'>
					<div className='mb-3 flex items-center justify-center gap-2 md:justify-start'>
						<Button
							className='text-muted-foreground hover:text-foreground h-7 text-xs'
							nativeButton={false}
							render={<Link href='/' prefetch={true} />}
							size='sm'
							variant='ghost'
						>
							<ChevronLeftIcon className='mr-1 size-3.5' />
							Kembali ke Beranda
						</Button>
						<span className='text-border text-xs'>/</span>
						<Badge
							className='rounded-4xl border border-emerald-800/20 bg-emerald-50 px-3 py-1 text-xs font-medium tracking-normal text-emerald-900 normal-case dark:border-emerald-500/30 dark:bg-emerald-950/60 dark:text-emerald-300'
							variant='default'
						>
							Keterbukaan Informasi
						</Badge>
					</div>

					<h1 className='text-foreground text-3xl font-bold tracking-tight sm:text-4xl'>
						Katalog Dokumen & Informasi Publik
					</h1>
					<p className='text-muted-foreground mt-2 max-w-3xl text-sm sm:text-base'>
						Arsip digital resmi regulasi daerah, formulir perizinan, standar operasional, dan dokumen
						akuntabilitas kinerja Dinas Lingkungan Hidup Kabupaten Lembata.
					</p>
				</div>

				{/* Search & Filter Bar */}
				<div className='border-border/80 bg-card mb-8 space-y-4 rounded-2xl border p-4 shadow-2xs sm:p-6'>
					<div className='relative w-full'>
						<SearchIcon className='text-muted-foreground absolute top-1/2 left-3.5 size-4 -translate-y-1/2' />
						<Input
							className='h-11 pr-10 pl-10 text-sm'
							onChange={handleSearchChange}
							placeholder='Cari dokumen berdasarkan judul, nomor perda, atau kata kunci...'
							value={search}
						/>
						{search && (
							<button
								aria-label='Hapus pencarian'
								className='text-muted-foreground hover:bg-muted hover:text-foreground absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1'
								onClick={handleClearSearch}
								type='button'
							>
								<XIcon className='size-4' />
							</button>
						)}
					</div>

					{/* Category Filter Pills */}
					<div className='flex flex-wrap items-center gap-2 pt-1'>
						<span className='text-muted-foreground mr-1 text-xs font-semibold'>Kategori:</span>
						{isFetchingKategori ? (
							<div className='flex items-center gap-2'>
								<Spinner className='size-4 text-emerald-700' />
								<span className='text-muted-foreground text-xs'>Memuat kategori...</span>
							</div>
						) : (
							categories.map((cat) => (
								<button
									className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${
										selectedCategoryId === cat.id
											? 'bg-emerald-800 text-white dark:bg-emerald-700'
											: 'border-border/80 bg-background text-muted-foreground hover:bg-muted hover:text-foreground border'
									}`}
									key={cat.id}
									onClick={() => handleCategoryChange(cat.id)}
									type='button'
								>
									{cat.nama}
								</button>
							))
						)}
					</div>
				</div>

				{/* Results Stats */}
				<div className='text-muted-foreground mb-4 flex items-center justify-between text-xs'>
					<div>
						Ditemukan <span className='text-foreground font-bold'>{totalItems}</span> dokumen publik
						{search && (
							<span>
								{' '}
								dengan kata kunci <span className='text-foreground font-semibold'>"{search}"</span>
							</span>
						)}
					</div>
				</div>

				{/* Documents List */}
				{isFetchingDokumen ? (
					<div className='border-border flex min-h-75 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed py-16 text-center'>
						<Spinner className='size-8 text-emerald-700' />
						<p className='text-muted-foreground text-sm'>Memuat daftar berkas dokumen...</p>
					</div>
				) : !dokumenData?.items || dokumenData.items.length === 0 ? (
					<Empty className='border-border min-h-75 rounded-2xl border p-8'>
						<EmptyHeader>
							<EmptyMedia className='text-muted-foreground size-12 rounded-full' variant='icon'>
								<FileTextIcon />
							</EmptyMedia>
							<EmptyTitle className='text-base font-bold'>Tidak Ada Dokumen Ditemukan</EmptyTitle>
							<EmptyDescription className='text-xs'>
								{search
									? 'Tidak ada dokumen yang cocok dengan kata kunci pencarian Anda. Coba kata kunci lain atau bersihkan filter.'
									: 'Belum ada dokumen yang dipublikasikan pada kategori yang dipilih.'}
							</EmptyDescription>
						</EmptyHeader>
						{(search || selectedCategoryId !== 'all') && (
							<EmptyContent>
								<Button
									className='text-xs'
									onClick={() => {
										setSearch('');
										setSelectedCategoryId('all');
										setPage(1);
									}}
									size='sm'
									variant='outline'
								>
									Reset Filter
								</Button>
							</EmptyContent>
						)}
					</Empty>
				) : (
					<ItemGroup className='gap-3'>
						{dokumenData.items.map((doc) => (
							<Item
								className='border-border/80 bg-card flex-col items-stretch justify-between gap-4 rounded-xl p-4 transition-all duration-200 hover:border-emerald-800/50 hover:shadow-xs sm:flex-row sm:flex-nowrap sm:items-center sm:p-5'
								key={doc.id}
								variant='outline'
							>
								<div className='flex min-w-0 flex-1 items-start gap-3.5'>
									<ItemMedia
										className='size-10 rounded-lg border border-emerald-800/20 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-emerald-300'
										variant='icon'
									>
										<FileTextIcon className='size-5' />
									</ItemMedia>
									<ItemContent className='min-w-0'>
										<div className='flex flex-wrap items-center gap-2'>
											<span className='rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300'>
												{doc.kategori?.nama || 'Dokumen'}
											</span>
											{doc.nomorDokumen && (
												<>
													<span className='text-muted-foreground font-mono text-[11px]'>{doc.nomorDokumen}</span>
													<span className='text-border text-xs'>•</span>
												</>
											)}
											<span className='text-muted-foreground text-[11px]'>Tahun {doc.tahun}</span>
											{doc.downloadCount > 0 && (
												<>
													<span className='text-border text-xs'>•</span>
													<span className='text-muted-foreground text-[11px]'>{doc.downloadCount}x diunduh</span>
												</>
											)}
										</div>
										<ItemTitle className='text-foreground line-clamp-none w-full text-sm leading-snug font-bold sm:text-base'>
											{doc.judul}
										</ItemTitle>
										{doc.deskripsi && (
											<ItemDescription className='text-xs leading-relaxed'>{doc.deskripsi}</ItemDescription>
										)}
									</ItemContent>
								</div>

								<ItemActions className='border-border/60 flex-col-reverse justify-between gap-1 border-t pt-3 sm:shrink-0 sm:border-t-0 sm:pt-0'>
									{doc.fileUkuran ? (
										<span className='text-muted-foreground font-mono text-xs'>{doc.fileUkuran}</span>
									) : null}
									<Button
										aria-label={`Unduh ${doc.judul}`}
										className='bg-emerald-800 text-white hover:bg-emerald-900 dark:bg-emerald-700'
										nativeButton={false}
										render={
											<Link
												href={getSafeExternalUrl(doc.fileUrl)}
												prefetch={false}
												rel='noopener noreferrer'
												target='_blank'
											/>
										}
										size='sm'
									>
										<DownloadIcon className='mr-1.5 size-3.5' />
										Unduh File
									</Button>
								</ItemActions>
							</Item>
						))}
					</ItemGroup>
				)}

				{/* Pagination Controls */}
				{totalPages > 1 && (
					<div className='mt-8 flex items-center justify-center gap-2'>
						<Button
							disabled={page <= 1}
							onClick={() => setPage((p) => Math.max(1, p - 1))}
							size='sm'
							variant='outline'
						>
							<ChevronLeftIcon className='mr-1 size-4' />
							Sebelumnya
						</Button>
						<span className='text-muted-foreground px-3 text-xs font-semibold'>
							Halaman {page} dari {totalPages}
						</span>
						<Button
							disabled={page >= totalPages}
							onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
							size='sm'
							variant='outline'
						>
							Selanjutnya
							<ChevronRightIcon className='ml-1 size-4' />
						</Button>
					</div>
				)}

				{/* Notice Banner */}
				<div className='border-border/80 bg-muted/30 text-muted-foreground mt-12 flex items-center gap-3 rounded-xl border p-4 text-xs'>
					<InfoIcon className='size-4 shrink-0 text-emerald-700 dark:text-emerald-400' />
					<p>
						Membutuhkan dokumen informasi publik lainnya yang belum tersedia di sini? Silakan ajukan
						permohonan informasi resmi Anda kepada Pejabat Pengelola Informasi dan Dokumentasi (PPID)
						Dinas Lingkungan Hidup Kabupaten Lembata.
					</p>
				</div>
			</div>
		</div>
	);
};
