'use client';

import { isBefore } from 'date-fns';
import {
	EyeIcon,
	ListChecksIcon,
	LockIcon,
	type LucideIcon,
	PenSquareIcon,
	TrashIcon,
	UnlockIcon
} from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

import { RkaJadwalSearchParam } from '@/features/perencanaan/rka-jadwal/components/common/field-rka-jadwal';
import { useGetRkaJadwalList } from '@/features/perencanaan/rka-jadwal/hooks';
import type { RkaJadwalListItem } from '@/features/perencanaan/rka-jadwal/types';
import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { SkpdSearchParam } from '@/features/umum/skpd/components/common/field-skpd';
import { Loading } from '@/shared/components/ui/loading';
import {
	TableActionSection,
	TableBodyData,
	TableCell,
	TableHead,
	TableHeaderSticky,
	TableHeadSort,
	TablePaginationSection,
	TableRow,
	TableSection
} from '@/shared/components/ui/table-data';
import { STATUS } from '@/shared/constants/status';
import { usePaginationQuery } from '@/shared/hooks/use-pagination-query';
import { getYear } from '@/shared/utils/date';
import { formatCurrency } from '@/shared/utils/number';
import { API_PATH, PATHNAME, QUERY_KEYS, type RkaSubGiatAction, TITLES } from '../../constants';
import { getRkaSubGiatActions } from '../../service';
import type { RkaSubGiatListItem } from '../../types';

const ACTION_ICONS: { key: RkaSubGiatAction; Icon: LucideIcon; isConfirm?: boolean }[] = [
	{ key: 'rincian', Icon: ListChecksIcon },
	{ key: 'view', Icon: EyeIcon },
	{ key: 'edit', Icon: PenSquareIcon },
	{ key: 'lockBl', Icon: LockIcon, isConfirm: true },
	{ key: 'unlockBl', Icon: UnlockIcon, isConfirm: true },
	{ key: 'lockBlRinci', Icon: LockIcon, isConfirm: true },
	{ key: 'unlockBlRinci', Icon: UnlockIcon, isConfirm: true },
	{ key: 'delete', Icon: TrashIcon, isConfirm: true }
];

const PARAMS = { limit: 10, sort: 'kodeSubGiat' };

const getActionItems = (
	props: { userRole?: string | null; jadwalList?: RkaJadwalListItem[] } & RkaSubGiatListItem
) => {
	const { id, kunciBl, kunciBlRinci, userRole, jadwalId, jadwalList } = props;

	const jadwal = jadwalList?.find((item) => item.id === jadwalId);
	const jadwalExpired = !!jadwal && isBefore(jadwal?.waktuSelesai, new Date());
	const jadwalLocked = !!jadwal && jadwal?.status === STATUS.LOCKED;

	const actions = getRkaSubGiatActions({
		kunciBl,
		kunciBlRinci,
		userRole,
		jadwalLocked: jadwalExpired || jadwalLocked
	});

	if (actions.size === 0) return null;

	const listTitle = TITLES.list;
	return ACTION_ICONS.filter(({ key }) => actions.has(key)).map(({ key, Icon, isConfirm }) => {
		const title = TITLES[key]?.replace(listTitle, '')?.trim() || key;
		let href = `${PATHNAME}/${id}/${key}`;
		if (isConfirm) href = `${PATHNAME}/${id}/confirm/${key}`;
		return { key, title, icon: Icon, href };
	});
};

export const RkaSubGiatListPage = () => {
	const { user, pegawai, isAdmin } = useSessionContext();
	const search = useSearchParams();
	const skpdId = search.get('skpdId');

	const { data: jadwalData } = useGetRkaJadwalList({ limit: 100 });

	const { data, meta, isLoading, isRefetching, refetch } = usePaginationQuery<RkaSubGiatListItem>({
		endpoint: API_PATH,
		queryKey: QUERY_KEYS.all,
		pathname: PATHNAME,
		params: { ...PARAMS, skpdId: skpdId || pegawai?.skpdId },
		conflicts: [['tahun', 'jadwalId']],
		enabled: !!skpdId || !!pegawai?.skpdId
	});

	const maxNumber = (data?.length + meta.startNumber)?.toString()?.length;

	return (
		<>
			{isRefetching && <Loading className='absolute z-20' />}
			<TableActionSection
				isRefetching={isRefetching}
				onRefetch={refetch}
				pathname={PATHNAME}
				showCreateButton={getRkaSubGiatActions({ userRole: user?.role }).has('create')}
				tahun={{ clearParams: ['page'] }}
			>
				<RkaJadwalSearchParam
					params={{ tahun: getYear() }}
					searchInPopup={true}
					searchParamsKeys={['tahun']}
				/>
				{isAdmin && (
					<SkpdSearchParam
						clearParams={['page']}
						defaultValue={pegawai?.skpdId}
						name='skpdId'
						params={{ usedBy: 'rka-sub-kegiatan' }}
					/>
				)}
			</TableActionSection>
			<TableSection>
				<TableHeaderSticky>
					<TableRow>
						<TableHead>No.</TableHead>
						<TableHeadSort columnName='kodeSubGiat'>Sub Kegiatan</TableHeadSort>
						<TableHeadSort className='text-right' columnName='pagu'>
							Pagu
						</TableHeadSort>
						<TableHead className='text-center'>Rincian</TableHead>
						<TableHead className='text-center'>#</TableHead>
					</TableRow>
				</TableHeaderSticky>
				<TableBodyData
					data={data}
					getMenu={getActionItems}
					isLoading={isLoading}
					maxNumber={maxNumber}
					menuArgs={{ userRole: user?.role, jadwalList: jadwalData?.items }}
					skeletonRows={meta.limit}
					startNumber={meta.startNumber}
				>
					{(item) => (
						<>
							<TableCell>
								<div>
									{item.kodeSubGiat} {item.namaSubGiat}
								</div>
								{(item.namaSubSkpd || item.namaSkpd) && (
									<div className='text-muted-foreground mt-1 text-xs'>
										{item.namaSubSkpd || item.namaSkpd}
									</div>
								)}
								<div className='text-muted-foreground mt-1 text-xs italic'>
									{item.namaProgram} - {item.namaGiat}
								</div>
							</TableCell>
							<TableCell className='text-right'>
								{item.jadwalMurniId ? (
									<>
										<div className='font-medium'>{formatCurrency(item.pagu)}</div>
										<div className='text-muted-foreground text-xs'>DPA: {formatCurrency(item.paguMurni)}</div>
									</>
								) : (
									<div className='font-medium'>{formatCurrency(item.pagu)}</div>
								)}
							</TableCell>
							<TableCell className='text-center'>
								<div className='flex flex-col items-center gap-1'>
									<span className='text-xs'>
										{item.kunciBl && item.kunciBlRinci
											? 'Dikunci'
											: !item.kunciBl && !item.kunciBlRinci
												? 'Dibuka'
												: item.kunciBl && !item.kunciBlRinci
													? 'Dikunci, Rincian Dibuka'
													: 'Dibuka, Rincian Dikunci'}
									</span>
									<Link
										className='text-primary inline-flex items-center gap-1 text-xs font-medium hover:underline'
										href={`${PATHNAME}/${item.id}/rincian`}
									>
										<ListChecksIcon className='size-3.5' />
										Rincian Belanja
									</Link>
								</div>
							</TableCell>
						</>
					)}
				</TableBodyData>
			</TableSection>
			<TablePaginationSection {...meta} />
		</>
	);
};
