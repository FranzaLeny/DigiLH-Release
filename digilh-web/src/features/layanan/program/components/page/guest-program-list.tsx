'use client';

import {
	CheckCircle2Icon,
	ChevronLeftIcon,
	MapPinIcon,
	PhoneCallIcon,
	SearchIcon,
	SparklesIcon,
	XIcon
} from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

import { Button } from '@/shared/components/ui/button';
import { ImageStorage } from '@/shared/components/ui/image';
import { Link } from '@/shared/components/ui/link';
import { Badge } from '@/shared/components/ui/shadcn/badge';
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle
} from '@/shared/components/ui/shadcn/dialog';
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
import { KATEGORI_PROGRAM_OPTIONS } from '../../constants';
import { useGetProgramList } from '../../hooks';
import type { ProgramListItem } from '../../types';
import { ProgramCard } from '../common/program-card';

export const GuestProgramListPage = () => {
	const searchParams = useSearchParams();
	const initialSearch = searchParams.get('search') || '';
	const initialKategori = searchParams.get('kategori') || 'all';

	const [search, setSearch] = useState(initialSearch);
	const [selectedKategori, setSelectedKategori] = useState<string>(initialKategori);
	const [page, setPage] = useState(1);
	const [selectedProgram, setSelectedProgram] = useState<ProgramListItem | null>(null);
	const limit = 9;

	useEffect(() => {
		const qSearch = searchParams.get('search') || '';
		const qKat = searchParams.get('kategori') || 'all';
		setSearch(qSearch);
		setSelectedKategori(qKat);
		setPage(1);
	}, [searchParams]);

	const { data: programData, isFetching: isFetchingProgram } = useGetProgramList({
		status: STATUS.ACTIVE,
		kategori: selectedKategori === 'all' ? undefined : selectedKategori,
		search: search.trim() ? search.trim() : undefined,
		page,
		limit
	});

	const categories = useMemo(() => {
		return [{ value: 'all', label: 'Semua Kategori' }, ...KATEGORI_PROGRAM_OPTIONS];
	}, []);

	const handleCategoryChange = (kat: string) => {
		setSelectedKategori(kat);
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

	const items = programData?.items || [];
	const totalPages = programData?.meta?.totalPages || 1;
	const totalItems = programData?.meta?.total ?? items.length;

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
							Inisiatif Unggulan
						</Badge>
					</div>

					<h1 className='text-foreground text-3xl font-bold tracking-tight sm:text-4xl'>
						Program & Inisiatif Unggulan Daerah
					</h1>
					<p className='text-muted-foreground mt-2 max-w-3xl text-sm sm:text-base'>
						Fokus kebijakan strategis, agenda aksi konservasi lingkungan hidup, dan program penyelamatan
						alam oleh Dinas Lingkungan Hidup Kabupaten Lembata.
					</p>
				</div>

				{/* Search & Filter Bar */}
				<div className='border-border/80 bg-card mb-8 space-y-4 rounded-2xl border p-4 shadow-2xs sm:p-6'>
					<div className='relative w-full'>
						<SearchIcon className='text-muted-foreground absolute top-1/2 left-3.5 size-4 -translate-y-1/2' />
						<Input
							className='h-11 pr-10 pl-10 text-sm'
							onChange={handleSearchChange}
							placeholder='Cari agenda program, inisiatif, atau wilayah sasaran...'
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
						{categories.map((cat) => (
							<button
								className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${
									selectedKategori === cat.value
										? 'bg-emerald-800 text-white dark:bg-emerald-700'
										: 'border-border/80 bg-background text-muted-foreground hover:bg-muted hover:text-foreground border'
								}`}
								key={cat.value}
								onClick={() => handleCategoryChange(cat.value)}
								type='button'
							>
								{cat.label}
							</button>
						))}
					</div>
				</div>

				{/* Results Stats */}
				<div className='text-muted-foreground mb-4 flex items-center justify-between text-xs'>
					<div>
						Ditemukan <span className='text-foreground font-bold'>{totalItems}</span> program unggulan
						{search && (
							<span>
								{' '}
								dengan kata kunci <span className='text-foreground font-semibold'>"{search}"</span>
							</span>
						)}
					</div>
				</div>

				{/* Program Grid */}
				{isFetchingProgram ? (
					<div className='border-border flex min-h-75 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed py-16 text-center'>
						<Spinner className='size-8 text-emerald-700' />
						<p className='text-muted-foreground text-sm'>Memuat daftar program unggulan...</p>
					</div>
				) : items.length === 0 ? (
					<Empty className='border-border min-h-75 rounded-2xl border p-8'>
						<EmptyHeader>
							<EmptyMedia className='text-muted-foreground size-12 rounded-full' variant='icon'>
								<SparklesIcon />
							</EmptyMedia>
							<EmptyTitle className='text-base font-bold'>Tidak Ada Program Ditemukan</EmptyTitle>
							<EmptyDescription className='text-xs'>
								{search
									? 'Tidak ditemukan program yang cocok dengan kata kunci pencarian Anda. Coba kata kunci lain atau bersihkan filter.'
									: 'Belum ada program yang terdaftar untuk kategori yang dipilih saat ini.'}
							</EmptyDescription>
						</EmptyHeader>
						{(search || selectedKategori !== 'all') && (
							<EmptyContent>
								<Button
									className='text-xs'
									onClick={() => {
										setSearch('');
										setSelectedKategori('all');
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
							{items.map((program) => (
								<ProgramCard
									key={program.slug || program.id}
									onActionClick={() => setSelectedProgram(program)}
									program={program}
									showAction={true}
								/>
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

			{/* Program Detail Modal Dialog */}
			<Dialog onOpenChange={(open) => !open && setSelectedProgram(null)} open={!!selectedProgram}>
				<DialogContent className='sm:max-w-2xl'>
					{selectedProgram && (
						<>
							<DialogHeader className='text-left'>
								<div className='flex flex-wrap items-center gap-2'>
									<Badge
										className='rounded-4xl border border-emerald-800/20 bg-emerald-50 px-3 py-1 text-xs font-medium tracking-normal text-emerald-900 normal-case dark:border-emerald-500/30 dark:bg-emerald-950/60 dark:text-emerald-300'
										variant='default'
									>
										{selectedProgram.kategori}
									</Badge>
									{selectedProgram.targetWilayah && (
										<span className='text-muted-foreground flex items-center gap-1 text-xs'>
											<MapPinIcon className='size-3 text-emerald-700 dark:text-emerald-400' />
											<span>Sasaran: {selectedProgram.targetWilayah}</span>
										</span>
									)}
								</div>
							</DialogHeader>

							<div className='no-scrollbar max-h-[calc(100vh-14rem)] space-y-4 overflow-y-auto pt-2'>
								<DialogTitle className='text-foreground mt-2 text-lg font-bold sm:text-xl'>
									{selectedProgram.judul}
								</DialogTitle>
								<DialogDescription className='text-muted-foreground mt-1 text-xs leading-relaxed sm:text-sm'>
									{selectedProgram.ringkasan}
								</DialogDescription>
								{/* Program Cover Image */}
								{selectedProgram.gambarSampul && (
									<div className='bg-muted relative aspect-video w-full overflow-hidden rounded-xl border'>
										<ImageStorage
											alt={selectedProgram.judul}
											className='h-full w-full object-cover'
											height={600}
											src={selectedProgram.gambarSampul}
											width={1000}
										/>
									</div>
								)}

								{/* Highlight Metric */}
								<div className='rounded-xl border border-emerald-800/20 bg-emerald-50/50 p-4 dark:border-emerald-500/20 dark:bg-emerald-950/30'>
									<div className='flex items-center gap-2.5 text-xs font-semibold text-emerald-950 sm:text-sm dark:text-emerald-200'>
										<CheckCircle2Icon className='size-4 text-emerald-700 dark:text-emerald-400' />
										<span>Pencapaian: {selectedProgram.highlight}</span>
									</div>
								</div>

								{/* Full Description */}
								{selectedProgram.deskripsi && (
									<div className='space-y-2'>
										<h4 className='text-foreground text-sm font-semibold'>Uraian & Deskripsi Lengkap</h4>
										<p className='text-muted-foreground text-xs leading-relaxed whitespace-pre-line sm:text-sm'>
											{selectedProgram.deskripsi}
										</p>
									</div>
								)}
							</div>

							<DialogFooter className='flex flex-col gap-2 py-2 sm:flex-row sm:justify-between'>
								<DialogClose
									render={
										<Button className='text-xs' type='button' variant='secondary'>
											Tutup
										</Button>
									}
								/>
								<Button
									className='bg-emerald-800 text-xs text-white hover:bg-emerald-900 dark:bg-emerald-700'
									nativeButton={false}
									render={<Link href='/lapor' prefetch={true} />}
								>
									<PhoneCallIcon className='mr-1.5 size-3.5' />
									<span>Aspirasi & Pengaduan Program</span>
								</Button>
							</DialogFooter>
						</>
					)}
				</DialogContent>
			</Dialog>
		</div>
	);
};
