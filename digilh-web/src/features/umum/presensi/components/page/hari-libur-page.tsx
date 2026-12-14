'use client';

import type { LucideIcon } from 'lucide-react';
import { CalendarDaysIcon, EyeIcon, PenSquareIcon, TrashIcon } from 'lucide-react';
import { notFound, usePathname } from 'next/navigation';
import { useMemo } from 'react';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { Loading, PageLoading } from '@/shared/components/ui/loading';
import {
	TableActionSection,
	TableBodyData,
	TableCell,
	TableHead,
	TableHeaderSticky,
	TablePaginationSection,
	TableRow,
	TableSection
} from '@/shared/components/ui/table-data';
import { usePaginationQuery } from '@/shared/hooks/use-pagination-query';
import { cn } from '@/shared/utils/css';
import { getStorageUrl } from '@/shared/utils/storage';
import { API_HARI_LIBUR_PATH, QUERY_KEYS } from '../../constants';
import { getPresensiHariLiburActions } from '../../service';
import type { PresensiHariLibur, PresensiHariLiburDetail } from '../../types';

const ACTION_ICONS: { key: 'edit' | 'delete' | 'detail'; Icon: LucideIcon; isConfirm?: boolean }[] =
	[
		{ key: 'detail', Icon: EyeIcon },
		{ key: 'edit', Icon: PenSquareIcon },
		{ key: 'delete', Icon: TrashIcon, isConfirm: true }
	];

const PARAMS = { limit: 10 };

const getActionItems = (props: { userRole?: string | null } & PresensiHariLiburDetail) => {
	const { id, userRole } = props;
	const actions = getPresensiHariLiburActions({ userRole });
	if (!id) return null;

	return ACTION_ICONS.filter(({ key }) => {
		if (key === 'detail') return actions.has('detail');
		if (key === 'edit') return actions.has('edit');
		if (key === 'delete') return actions.has('delete');
		return false;
	}).map(({ key, Icon, isConfirm }) => {
		let title = 'Ubah';
		if (key === 'detail') title = 'Detail';
		else if (key === 'delete') title = 'Hapus';

		const href =
			key === 'detail'
				? `/umum/presensi/hari-libur/${id}`
				: isConfirm
					? `/umum/presensi/hari-libur/${id}/confirm/${key}`
					: `/umum/presensi/hari-libur/${id}/${key}`;
		return { key, title, icon: Icon, href };
	});
};

export const PresensiHariLiburListPage = () => {
	const { user, isPending, isAdmin } = useSessionContext();
	const pathname = usePathname();

	const { data, meta, isLoading, isRefetching, refetch } = usePaginationQuery<PresensiHariLibur>({
		endpoint: API_HARI_LIBUR_PATH,
		queryKey: [...QUERY_KEYS.hariLiburList()],
		pathname: API_HARI_LIBUR_PATH,
		params: PARAMS
	});

	const groupedData = useMemo(() => {
		if (!data) return [];
		const grouped: Record<string, PresensiHariLiburDetail> = {};
		for (const item of data) {
			if (!grouped[item.id]) {
				grouped[item.id] = { ...item, tanggal: [item.tanggal] } as unknown as PresensiHariLiburDetail;
			} else {
				grouped[item.id].tanggal.push(item.tanggal);
			}
		}
		return Object.values(grouped);
	}, [data]);

	const actions = getPresensiHariLiburActions({ userRole: user?.role });
	const hasAccess = actions.has('list');

	if (isPending) return <PageLoading />;
	if (!hasAccess) return notFound();

	const maxNumber = (groupedData.length + meta.startNumber)?.toString()?.length;

	return (
		<>
			{isRefetching && <Loading className='absolute z-20' />}

			<TableActionSection
				isRefetching={isRefetching}
				onRefetch={refetch}
				pathname={pathname}
				search={isAdmin}
				showCreateButton={actions.has('create')}
			/>

			{/* Table Hari Libur */}
			<TableSection>
				<TableHeaderSticky>
					<TableRow className='whitespace-nowrap'>
						<TableHead className='w-16 text-center'>No.</TableHead>
						<TableHead>Nama Hari Libur</TableHead>
						<TableHead>Kategori</TableHead>
						<TableHead>Jumlah Hari</TableHead>
						<TableHead>Keterangan</TableHead>
						<TableHead>Lampiran</TableHead>
						<TableHead className='w-24 text-center'>#</TableHead>
					</TableRow>
				</TableHeaderSticky>
				<TableBodyData
					data={groupedData}
					emptyText='Tidak ada data pengaturan hari libur'
					getMenu={getActionItems}
					isLoading={isLoading}
					maxNumber={maxNumber}
					menuArgs={{ userRole: user?.role }}
					skeletonRows={meta.limit}
					startNumber={meta.startNumber}
					totalColumns={7}
				>
					{(item) => {
						return (
							<>
								<TableCell className='text-foreground text-xs font-semibold'>{item.nama}</TableCell>
								<TableCell className='text-foreground text-xs font-medium'>
									<div className='inline-flex items-center gap-1.5'>
										<span
											className={cn(
												'size-1.5 rounded-full',
												item.tipe === 'libur_nasional' ? 'bg-red-500' : 'bg-amber-500'
											)}
										/>
										<span>{item.tipe === 'libur_nasional' ? 'Libur Nasional' : 'Cuti Bersama'}</span>
									</div>
								</TableCell>
								<TableCell className='text-muted-foreground text-xs font-semibold'>
									<div className='flex items-center gap-1.5'>
										<CalendarDaysIcon className='text-primary size-3.5' />
										<span>{item.tanggal.length} Hari</span>
									</div>
								</TableCell>
								<TableCell
									className='text-muted-foreground max-w-48 truncate text-xs'
									title={item.keterangan || '-'}
								>
									{item.keterangan || '-'}
								</TableCell>
								<TableCell className='text-xs'>
									{item.dokumenUrl ? (
										<a
											className='font-semibold text-blue-600 hover:underline'
											href={getStorageUrl(item.dokumenUrl)}
											rel='noopener noreferrer'
											target='_blank'
										>
											Lihat Lampiran
										</a>
									) : (
										'-'
									)}
								</TableCell>
							</>
						);
					}}
				</TableBodyData>
			</TableSection>
			<TablePaginationSection {...meta} />
		</>
	);
};
