'use client';

import type { LucideIcon } from 'lucide-react';
import {
	CheckCircle2Icon,
	EyeIcon,
	MapPinIcon,
	PenSquareIcon,
	RotateCcw,
	TrashIcon,
	UsersIcon,
	XCircleIcon
} from 'lucide-react';
import { notFound, usePathname } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { Loading, PageLoading } from '@/shared/components/ui/loading';
import { StatusBadge } from '@/shared/components/ui/status';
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
import { formatDate } from '@/shared/utils/date';
import {
	API_SETTINGS_PATH,
	PATHNAME,
	type PresensiPengaturanAction,
	QUERY_KEYS,
	TITLES
} from '../../constants';
import { getPresensiPengaturanActions } from '../../service';
import type { PresensiPengaturan } from '../../types';

const ACTION_ICONS: {
	key: PresensiPengaturanAction | 'pegawai';
	Icon: LucideIcon;
	isConfirm?: boolean;
}[] = [
	{ key: 'detail', Icon: EyeIcon },
	{ key: 'editSettings', Icon: PenSquareIcon },
	{ key: 'pegawai', Icon: UsersIcon },
	{ key: 'deactivateSettings', Icon: XCircleIcon, isConfirm: true },
	{ key: 'activateSettings', Icon: CheckCircle2Icon, isConfirm: true },
	{ key: 'draftSettings', Icon: RotateCcw, isConfirm: true },
	{ key: 'delete', Icon: TrashIcon, isConfirm: true }
];

const PARAMS = { limit: 10 };

const getActionItems = (
	props: {
		userRole?: string | null;
		pegawaiSkpdId?: string | null;
		isAdmin: boolean;
	} & PresensiPengaturan
) => {
	const { status, id, userRole, pegawaiSkpdId, isAdmin } = props;
	const actions = getPresensiPengaturanActions({ status, userRole });

	const hasAccess = isAdmin || pegawaiSkpdId === props.skpdId;
	if (!hasAccess || !id) return null;

	const listTitle = TITLES.settings;
	return ACTION_ICONS.filter(
		({ key }) => key === 'pegawai' || actions.has(key as PresensiPengaturanAction)
	).map(({ key, Icon, isConfirm }) => {
		const title =
			key === 'pegawai'
				? 'Kelola Pegawai'
				: TITLES[key as keyof typeof TITLES]?.replace(listTitle, '')?.trim() || key;
		let href =
			key === 'detail'
				? `${PATHNAME}/${id}`
				: `${PATHNAME}/${id}/${key === 'editSettings' ? 'edit' : key}`;
		if (isConfirm) {
			const actionName = key === 'delete' ? 'delete' : key.replace('Settings', '');
			href = `${PATHNAME}/${id}/confirm/${actionName}`;
		}
		return { key, title, icon: Icon, href };
	});
};

export const PresensiPengaturanListPage = () => {
	const { user, pegawai, isPending, isAdmin } = useSessionContext();
	const pathname = usePathname();

	const { data, meta, isLoading, isRefetching, refetch } = usePaginationQuery<PresensiPengaturan>({
		endpoint: API_SETTINGS_PATH,
		queryKey: [...QUERY_KEYS.settingsList()],
		pathname,
		params: PARAMS
	});

	const actions = getPresensiPengaturanActions({ userRole: user?.role });
	const hasAccess = actions.has('list');

	if (isPending) return <PageLoading />;
	if (!hasAccess) return notFound();

	const maxNumber = ((data?.length ?? 0) + (meta?.startNumber ?? 1))?.toString()?.length || 1;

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

			{/* Table Settings */}
			<TableSection>
				<TableHeaderSticky>
					<TableRow>
						<TableHead className='text-center' rowSpan={2}>
							No.
						</TableHead>
						<TableHead rowSpan={2}>Nama SKPD</TableHead>
						<TableHead rowSpan={2}>Lokasi</TableHead>
						<TableHead className='text-center' rowSpan={2}>
							Radius
						</TableHead>
						<TableHead className='h-fit text-center' colSpan={3}>
							<div className='w-full border-b'>Waktu Presensi</div>
						</TableHead>
						<TableHead className='text-center' rowSpan={2}>
							Masa Berlaku
						</TableHead>
						<TableHead className='text-center' rowSpan={2}>
							Status
						</TableHead>
						<TableHead className='w-24 text-center' rowSpan={2}>
							#
						</TableHead>
					</TableRow>
					<TableRow>
						<TableHead className='h-fit text-center'>Masuk</TableHead>
						<TableHead className='h-fit text-center'>Istirahat</TableHead>
						<TableHead className='h-fit text-center'>Pulang</TableHead>
					</TableRow>
				</TableHeaderSticky>
				<TableBodyData
					data={data}
					emptyText='Tidak ada data pengaturan geofence SKPD'
					getMenu={getActionItems}
					isLoading={isLoading}
					maxNumber={maxNumber}
					menuArgs={{ userRole: user?.role, pegawaiSkpdId: pegawai?.skpdId, isAdmin }}
					skeletonRows={meta.limit}
					startNumber={meta.startNumber}
					totalColumns={10}
				>
					{(item) => {
						const namaSkpd = item.skpd?.nama || item.skpdId;
						return (
							<>
								<TableCell
									className='text-foreground max-w-64 truncate text-xs font-semibold'
									title={namaSkpd}
								>
									{namaSkpd}
								</TableCell>

								<TableCell className='text-xs font-medium'>
									<div className='text-muted-foreground flex items-center gap-1.5'>
										<MapPinIcon className='size-3 text-red-500' />
										<span>
											{Number(item.latitude).toFixed(6)}, {Number(item.longitude).toFixed(6)}
										</span>
									</div>
								</TableCell>
								<TableCell className='text-center text-xs font-semibold'>{`${item.radius} m`}</TableCell>
								<TableCell className='text-center text-xs font-medium'>
									<span className='rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-[10px] text-sky-800'>
										{item.jamMasuk.slice(0, 5)}
									</span>
								</TableCell>
								<TableCell className='text-center text-xs font-medium'>
									<span className='rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-[10px] text-sky-800'>
										{item.jamIstirahatMulai?.slice(0, 5)} - {item.jamIstirahatSelesai?.slice(0, 5)}
									</span>
								</TableCell>
								<TableCell className='text-center text-xs font-medium'>
									<span className='rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] text-emerald-800'>
										{item.jamPulang.slice(0, 5)}
									</span>
								</TableCell>
								<TableCell className='text-center text-xs font-semibold'>
									<div className='flex flex-col items-center gap-0.5'>
										<span>
											{item.tanggalMulai ? formatDate(new Date(item.tanggalMulai), 'dd/MM/yyyy') : '-'}
										</span>
										{item.tanggalBerakhir && (
											<span className='text-muted-foreground text-[9px] font-normal'>
												s.d. {formatDate(new Date(item.tanggalBerakhir), 'dd/MM/yyyy')}
											</span>
										)}
									</div>
								</TableCell>
								<TableCell className='text-center text-xs font-medium'>
									<StatusBadge status={item.status} />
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
