'use client';

import {
	CheckCircleIcon,
	EyeIcon,
	FileEditIcon,
	LockIcon,
	type LucideIcon,
	PenSquareIcon,
	TrashIcon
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
	TablePaginationSection,
	TableRow,
	TableSection
} from '@/shared/components/ui/table-data';
import { usePaginationQuery } from '@/shared/hooks/use-pagination-query';
import { useTahun } from '@/shared/hooks/use-tahun';
import { API_PATH, PATHNAME, QUERY_KEYS, type SumberDanaAction, TITLES } from '../../constants';
import { getSumberDanaActions } from '../../service';
import type { SumberDanaListItem } from '../../types';

const ACTION_ICONS: { key: SumberDanaAction; Icon: LucideIcon; isConfirm?: boolean }[] = [
	{ key: 'view', Icon: EyeIcon },
	{ key: 'edit', Icon: PenSquareIcon },
	{ key: 'delete', Icon: TrashIcon, isConfirm: true },
	{ key: 'lock', Icon: LockIcon, isConfirm: true },
	{ key: 'activate', Icon: CheckCircleIcon, isConfirm: true },
	{ key: 'draft', Icon: FileEditIcon, isConfirm: true }
];

const PARAMS = { limit: 10, sort: 'kodeDana' };

const getActionItems = (props: { userRole?: string | null } & SumberDanaListItem) => {
	const { id, status, userRole } = props;
	const actions = getSumberDanaActions({ userRole, status });

	if (actions.size === 0) return null;
	return ACTION_ICONS.filter(({ key }) => actions.has(key)).map(({ key, Icon, isConfirm }) => {
		const title = TITLES[key] || key;
		let href = `${PATHNAME}/${id}/${key}`;
		if (isConfirm) href = `${PATHNAME}/${id}/confirm/${key}`;
		return { key, title, icon: Icon, href };
	});
};

export const SumberDanaListPage = () => {
	const { user, isPending } = useSessionContext();
	const { tahun } = useTahun();

	const actions = getSumberDanaActions({ userRole: user?.role });
	const canList = actions.has('list');
	const canCreate = actions.has('create');

	const { data, meta, isLoading, isRefetching, refetch } = usePaginationQuery<SumberDanaListItem>({
		endpoint: API_PATH,
		queryKey: QUERY_KEYS.all,
		pathname: PATHNAME,
		params: { ...PARAMS, tahun },
		enabled: !isPending && canList
	});

	if (isPending) return <PageLoading />;
	if (!canList) return notFound();

	const maxNumber = ((data?.length ?? 0) + (meta?.startNumber ?? 1) - 1).toString().length;

	return (
		<>
			{isRefetching && <Loading className='absolute z-20' />}
			<TableActionSection
				isRefetching={isRefetching}
				onRefetch={refetch}
				pathname={PATHNAME}
				showCreateButton={canCreate}
				tahun={{ clearParams: ['page'], defaultValue: tahun, multiple: false }}
			/>
			<TableSection>
				<TableHeaderSticky>
					<TableRow>
						<TableHead>No.</TableHead>
						<TableHead>Kode Dana</TableHead>
						<TableHead>Nama Dana</TableHead>
						<TableHead className='text-center'>Level</TableHead>
						<TableHead className='text-center'>Status</TableHead>
						<TableHead className='text-center'>#</TableHead>
					</TableRow>
				</TableHeaderSticky>
				<TableBodyData
					data={data}
					getMenu={getActionItems}
					isLoading={isLoading}
					maxNumber={maxNumber}
					menuArgs={{ userRole: user?.role }}
					skeletonRows={meta.limit}
					startNumber={meta.startNumber}
				>
					{(item) => (
						<>
							<TableCell className='text-xs font-bold'>{item.kodeDana}</TableCell>
							<TableCell className='font-medium'>{item.namaDana}</TableCell>
							<TableCell className='text-center'>{item.level}</TableCell>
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
