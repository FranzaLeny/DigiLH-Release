'use client';

import type { LucideIcon } from 'lucide-react';
import {
	CalendarDaysIcon,
	CheckCircle2Icon,
	EyeIcon,
	PenSquareIcon,
	RotateCcw,
	TrashIcon,
	UserIcon,
	XCircleIcon
} from 'lucide-react';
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
import { STATUS, STATUS_LABEL } from '@/shared/constants/status';
import { usePaginationQuery } from '@/shared/hooks/use-pagination-query';
import { cn } from '@/shared/utils/css';
import { formatNip } from '@/shared/utils/nip';
import { getStorageUrl } from '@/shared/utils/storage';
import { API_ABSEN_PATH, QUERY_KEYS } from '../../constants';
import { getPresensiAbsenActions } from '../../service';
import type { PresensiAbsen } from '../../types';

const ACTION_ICONS: {
	key: 'edit' | 'delete' | 'approve' | 'reject' | 'revertToPending' | 'detail';
	Icon: LucideIcon;
	isConfirm?: boolean;
}[] = [
	{ key: 'detail', Icon: EyeIcon },
	{ key: 'edit', Icon: PenSquareIcon },
	{ key: 'approve', Icon: CheckCircle2Icon, isConfirm: true },
	{ key: 'reject', Icon: XCircleIcon, isConfirm: true },
	{ key: 'revertToPending', Icon: RotateCcw, isConfirm: true },
	{ key: 'delete', Icon: TrashIcon, isConfirm: true }
];

const PARAMS = { limit: 10 };

const getActionItems = (props: { userRole?: string | null } & Omit<PresensiAbsen, 'tanggal'>) => {
	const { id, userRole, status } = props;
	const actions = getPresensiAbsenActions({ userRole, status });
	if (!id) return null;

	return ACTION_ICONS.filter(({ key }) => actions.has(key)).map(({ key, Icon, isConfirm }) => {
		let title = 'Ubah';
		if (key === 'detail') title = 'Detail';
		else if (key === 'approve') title = 'Setujui';
		else if (key === 'reject') title = 'Tolak';
		else if (key === 'revertToPending') title = 'Batal Status';
		else if (key === 'delete') title = 'Hapus/Batalkan';

		const href =
			key === 'detail'
				? `/umum/presensi/absen/${id}`
				: isConfirm
					? `/umum/presensi/absen/${id}/confirm/${key}`
					: `/umum/presensi/absen/${id}/${key}`;
		return { key, title, icon: Icon, href };
	});
};

const AbsenStatusBadge = ({ status }: { status: number }) => {
	const label = STATUS_LABEL[status] || 'Menunggu';
	let dotColor = 'bg-yellow-500';
	if (status === STATUS.APPROVED) {
		dotColor = 'bg-emerald-500';
	} else if (status === STATUS.REJECTED) {
		dotColor = 'bg-red-500';
	}
	return (
		<span className='text-foreground inline-flex items-center gap-1.5 text-xs font-medium'>
			<span className={cn('size-1.5 rounded-full', dotColor)} />
			{label}
		</span>
	);
};

export const PresensiAbsenListPage = () => {
	const { user, isPending, isAdmin } = useSessionContext();
	const pathname = usePathname();

	const { data, meta, isLoading, isRefetching, refetch } = usePaginationQuery<PresensiAbsen>({
		endpoint: API_ABSEN_PATH,
		queryKey: [...QUERY_KEYS.absenList()],
		pathname: API_ABSEN_PATH,
		params: PARAMS
	});

	const groupedData = useMemo(() => {
		if (!data) return [];
		const grouped: Record<string, Omit<PresensiAbsen, 'tanggal'> & { tanggal: string[] }> = {};
		for (const item of data) {
			if (!grouped[item.id]) {
				grouped[item.id] = { ...item, tanggal: [item.tanggal] };
			} else {
				grouped[item.id].tanggal.push(item.tanggal);
			}
		}
		return Object.values(grouped);
	}, [data]);

	const actions = getPresensiAbsenActions({ userRole: user?.role });
	const hasAccess = actions.has('list') || actions.has('listOwned');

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
				showCreateButton={actions.has('create') || actions.has('createOwned')}
			/>

			{/* Table Absen */}
			<TableSection>
				<TableHeaderSticky>
					<TableRow>
						<TableHead className='w-16 text-center'>No.</TableHead>
						<TableHead>Nama Pegawai</TableHead>
						<TableHead>Jenis</TableHead>
						<TableHead>Jumlah Hari</TableHead>
						<TableHead>Keterangan</TableHead>
						<TableHead>Lampiran</TableHead>
						<TableHead className='text-center'>Status</TableHead>
						<TableHead className='w-24 text-center'>#</TableHead>
					</TableRow>
				</TableHeaderSticky>
				<TableBodyData
					data={groupedData}
					emptyText='Tidak ada data pengajuan absen'
					getMenu={getActionItems}
					isLoading={isLoading}
					maxNumber={maxNumber}
					menuArgs={{ userRole: user?.role }}
					skeletonRows={meta.limit}
					startNumber={meta.startNumber}
					totalColumns={8}
				>
					{(item) => {
						return (
							<>
								<TableCell className='text-foreground text-xs font-semibold'>
									<div className='flex items-center gap-1.5'>
										<UserIcon className='text-muted-foreground size-3.5' />
										<div className='flex flex-col'>
											<span>{item.nama || 'Pegawai Terdaftar'}</span>
											{item.nip && (
												<span className='text-muted-foreground text-[10px] font-normal'>
													{formatNip(item.nip, 'NIP')}
												</span>
											)}
										</div>
									</div>
								</TableCell>
								<TableCell className='text-foreground text-xs font-medium'>
									<div className='inline-flex items-center gap-1.5'>
										<span
											className={cn(
												'size-1.5 rounded-full',
												item.tipe === 'cuti'
													? 'bg-blue-500'
													: item.tipe === 'sakit'
														? 'bg-red-500'
														: 'bg-emerald-500'
											)}
										/>
										<span>
											{item.tipe === 'cuti' ? 'Cuti' : item.tipe === 'sakit' ? 'Sakit' : 'Tugas Dinas'}
										</span>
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
								<TableCell className='text-center'>
									<AbsenStatusBadge status={item.status} />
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
export default PresensiAbsenListPage;
