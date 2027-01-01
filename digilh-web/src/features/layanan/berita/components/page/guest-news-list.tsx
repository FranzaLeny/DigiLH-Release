'use client';

import { ChevronLeftIcon, NewspaperIcon, SearchIcon, XIcon } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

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
	Pagination,
	PaginationContent,
	PaginationItem,
	PaginationLink,
	PaginationNext,
	PaginationPrevious
} from '@/shared/components/ui/shadcn/pagination';
import { Spinner } from '@/shared/components/ui/shadcn/spinner';
import { STATUS } from '@/shared/constants/status';
import { useGetBeritaList, useGetKategoriBeritaList } from '../../hooks';
import { BeritaCard } from '../common/berita-card';

export const GuestNewsListPage = () => {
	const searchParams = useSearchParams();
	const initialSearch = searchParams.get('search') || searchParams.get('tag') || '';
	const initialKategoriId = searchParams.get('kategoriId') || 'all';

	const [search, setSearch] = useState(initialSearch);
	const [selectedCategoryId, setSelectedCategoryId] = useState<string>(initialKategoriId);
	const [page, setPage] = useState(1);
	const limit = 9;

	useEffect(() => {
		const qSearch = searchParams.get('search') || searchParams.get('tag') || '';
		const qKat = searchParams.get('kategoriId') || 'all';
		setSearch(qSearch);
		setSelectedCategoryId(qKat);
		setPage(1);
	}, [searchParams]);

	const { data: kategoriData, isFetching: isFetchingKategori } = useGetKategoriBeritaList({
		status: STATUS.ACTIVE,
		limit: 100
	});

	const { data: beritaData, isFetching: isFetchingBerita } = useGetBeritaList({
		status: STATUS.PUBLISHED,
		kategoriId: selectedCategoryId === 'all' ? undefined : selectedCategoryId,
		search: search.trim() ? search.trim() : undefined,
		page,
		limit
	});

	const categories = useMemo(() => {
		const list = [{ id: 'all', nama: 'Semua Kategori' }];
		const items = kategoriData?.items || [];
		if (items.length > 0) {
			list.push(...items.map((k) => ({ id: k.id, nama: k.nama })));
		}
		return list;
	}, [kategoriData]);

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

	const items = beritaData?.items || [];
	const totalPages = beritaData?.meta?.totalPages || 1;
	const totalItems = beritaData?.meta?.total ?? items.length;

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
							Kabar & Informasi Resmi
						</Badge>
					</div>

					<h1 className='text-foreground text-3xl font-bold tracking-tight sm:text-4xl'>
						Berita dan Publikasi
					</h1>
					<p className='text-muted-foreground mt-2 max-w-3xl text-sm sm:text-base'>
						Dokumentasi resmi liputan kegiatan lapangan, sosialisasi pelestarian lingkungan, dan publikasi
						agenda kedinasan Dinas Lingkungan Hidup Kabupaten Lembata.
					</p>
				</div>

				{/* Search & Filter Bar */}
				<div className='border-border/80 bg-card mb-8 space-y-4 rounded-2xl border p-4 shadow-2xs sm:p-6'>
					<div className='relative w-full'>
						<SearchIcon className='text-muted-foreground absolute top-1/2 left-3.5 size-4 -translate-y-1/2' />
						<Input
							className='h-11 pr-10 pl-10 text-sm'
							onChange={handleSearchChange}
							placeholder='Cari berita, agenda kedinasan, atau kata kunci...'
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
						Ditemukan <span className='text-foreground font-bold'>{totalItems}</span> artikel berita
						{search && (
							<span>
								{' '}
								dengan kata kunci <span className='text-foreground font-semibold'>"{search}"</span>
							</span>
						)}
					</div>
				</div>

				{/* News Grid */}
				{isFetchingBerita ? (
					<div className='border-border flex min-h-75 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed py-16 text-center'>
						<Spinner className='size-8 text-emerald-700' />
						<p className='text-muted-foreground text-sm'>Memuat daftar berita...</p>
					</div>
				) : items.length === 0 ? (
					<Empty className='border-border min-h-75 rounded-2xl border p-8'>
						<EmptyHeader>
							<EmptyMedia className='text-muted-foreground size-12 rounded-full' variant='icon'>
								<NewspaperIcon />
							</EmptyMedia>
							<EmptyTitle className='text-base font-bold'>Tidak Ada Berita Ditemukan</EmptyTitle>
							<EmptyDescription className='text-xs'>
								{search
									? `Tidak ditemukan berita yang cocok dengan kata kunci "${search}". Coba kata kunci lain atau bersihkan filter.`
									: 'Belum ada publikasi berita untuk kategori yang dipilih saat ini.'}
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
									Reset Pencarian
								</Button>
							</EmptyContent>
						)}
					</Empty>
				) : (
					<div className='space-y-10'>
						<div className='grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3'>
							{items.map((news) => (
								<BeritaCard data={news} key={news.id} />
							))}
						</div>

						{/* Pagination Controls */}
						{totalPages > 1 && (
							<div className='flex items-center justify-center pt-6'>
								<Pagination>
									<PaginationContent>
										{page > 1 && (
											<PaginationItem>
												<PaginationPrevious onClick={() => setPage((p) => Math.max(1, p - 1))} />
											</PaginationItem>
										)}
										{Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
											<PaginationItem key={p}>
												<PaginationLink isActive={p === page} onClick={() => setPage(p)}>
													{p}
												</PaginationLink>
											</PaginationItem>
										))}
										{page < totalPages && (
											<PaginationItem>
												<PaginationNext onClick={() => setPage((p) => Math.min(totalPages, p + 1))} />
											</PaginationItem>
										)}
									</PaginationContent>
								</Pagination>
							</div>
						)}
					</div>
				)}
			</div>
		</div>
	);
};
