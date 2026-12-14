'use client';

import {
	CheckCircleIcon,
	CopyIcon,
	EyeIcon,
	FileEditIcon,
	LockIcon,
	type LucideIcon,
	PenSquareIcon,
	TrashIcon,
	UserCheckIcon
} from 'lucide-react';
import { notFound } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { Loading, PageLoading } from '@/shared/components/ui/loading';
import { StatusBadge } from '@/shared/components/ui/status';
import {
	TableActionSection,
	TableBodyData,
	TableCell,
	TableHead,
	TableHeaderSticky,
	type TableMenuItem,
	TablePaginationSection,
	TableRow,
	TableSection
} from '@/shared/components/ui/table-data';
import { usePaginationQuery } from '@/shared/hooks/use-pagination-query';
import { API_PATH, PATHNAME, QUERY_KEYS, type TapdAction, TITLES } from '../../constants';
import { getTapdActions } from '../../service';
import type { TapdListItem } from '../../types';

const ACTION_ICONS: { key: TapdAction; Icon: LucideIcon; isConfirm?: boolean }[] = [
	{ key: 'view', Icon: EyeIcon },
	{ key: 'edit', Icon: PenSquareIcon },
	{ key: 'copy', Icon: CopyIcon },
	{ key: 'assign', Icon: UserCheckIcon },
	{ key: 'delete', Icon: TrashIcon, isConfirm: true },
	{ key: 'lock', Icon: LockIcon, isConfirm: true },
	{ key: 'activate', Icon: CheckCircleIcon, isConfirm: true },
	{ key: 'draft', Icon: FileEditIcon, isConfirm: true }
];

const PARAMS = { limit: 10 };

export const TapdListPage = () => {
	const { user, isPending } = useSessionContext();

	const actions = getTapdActions({ userRole: user?.role });
	const canList = actions.has('list');
	const canCreate = actions.has('create');

	const { data, meta, isLoading, isRefetching, refetch } = usePaginationQuery<TapdListItem>({
		endpoint: API_PATH,
		queryKey: [...QUERY_KEYS.all, 'list'],
		pathname: PATHNAME,
		params: { ...PARAMS },
		enabled: !isPending && canList
	});

	if (isPending) return <PageLoading />;
	if (!canList) return notFound();

	const getActionItems = (item: TapdListItem): TableMenuItem[] | null => {
		const actions = getTapdActions({ userRole: user?.role, status: item.status });
		if (actions.size === 0) return null;

		return ACTION_ICONS.filter(({ key }) => actions.has(key)).map(({ key, Icon, isConfirm }) => {
			const title = TITLES[key] || key;
			let href = `${PATHNAME}/${item.id}/${key}`;
			if (key === 'copy') href = `${PATHNAME}/create?copyFrom=${item.id}`;
			if (isConfirm) href = `${PATHNAME}/${item.id}/confirm/${key}`;
			return { key, title, icon: Icon, href };
		});
	};

	const maxNumber = ((data?.length ?? 0) + (meta?.startNumber ?? 1) - 1).toString().length;

	return (
		<>
			{isRefetching && <Loading className='absolute z-20' />}
			<TableActionSection
				isRefetching={isRefetching}
				onRefetch={refetch}
				pathname={PATHNAME}
				showCreateButton={canCreate}
				status={undefined}
			/>
			<TableSection>
				<TableHeaderSticky>
					<TableRow>
						<TableHead>No.</TableHead>
						<TableHead>Nama TAPD</TableHead>
						<TableHead className='text-center'>Tahun</TableHead>
						<TableHead className='text-center'>Total Anggota</TableHead>
						<TableHead className='text-center'>Default?</TableHead>
						<TableHead className='text-center'>Status</TableHead>
						<TableHead className='text-center'>#</TableHead>
					</TableRow>
				</TableHeaderSticky>
				<TableBodyData
					data={data || []}
					getMenu={getActionItems}
					isLoading={isLoading}
					maxNumber={maxNumber}
					menuArgs={{ userRole: user?.role }}
					skeletonRows={meta.limit}
					startNumber={meta.startNumber}
				>
					{(item) => (
						<>
							<TableCell className='font-medium'>{item.nama}</TableCell>
							<TableCell className='text-center'>{item.tahun || '-'}</TableCell>
							<TableCell className='text-center'>{item.totalAnggota}</TableCell>
							<TableCell className='text-center'>{item.isDefault ? 'Ya' : 'Tidak'}</TableCell>
							<TableCell className='text-center'>
								<StatusBadge status={item.status} />
							</TableCell>
						</>
					)}
				</TableBodyData>
			</TableSection>
			<TablePaginationSection {...meta} />
		</>
	);
};
