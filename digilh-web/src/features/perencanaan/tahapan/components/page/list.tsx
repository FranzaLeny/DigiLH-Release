'use client';

import {
	ArchiveIcon,
	CheckCircleIcon,
	CopyIcon,
	EyeIcon,
	FileEditIcon,
	LockIcon,
	type LucideIcon,
	PenSquareIcon,
	TrashIcon,
	XCircleIcon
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
import { API_PATH, PATHNAME, QUERY_KEYS, type TahapanAction, TITLES } from '../../constants';
import { getTahapanActions } from '../../service';
import type { TahapanListItem } from '../../types';

const ACTION_ICONS: { key: TahapanAction; Icon: LucideIcon; isConfirm?: boolean }[] = [
	{ key: 'view', Icon: EyeIcon },
	{ key: 'edit', Icon: PenSquareIcon },
	{ key: 'copy', Icon: CopyIcon },
	{ key: 'delete', Icon: TrashIcon, isConfirm: true },
	{ key: 'lock', Icon: LockIcon, isConfirm: true },
	{ key: 'activate', Icon: CheckCircleIcon, isConfirm: true },
	{ key: 'deactivate', Icon: XCircleIcon, isConfirm: true },
	{ key: 'draft', Icon: FileEditIcon, isConfirm: true },
	{ key: 'archive', Icon: ArchiveIcon, isConfirm: true }
];

const PARAMS = { limit: 10, sort: 'namaTahap' };

const getActionItems = (props: { userRole?: string | null } & TahapanListItem) => {
	const { id, status, userRole } = props;
	const actions = getTahapanActions({ userRole, status });

	if (actions.size === 0) return null;
	return ACTION_ICONS.filter(({ key }) => actions.has(key)).map(({ key, Icon, isConfirm }) => {
		const title = TITLES[key] || key;
		let href = `${PATHNAME}/${id}/${key}`;
		if (key === 'copy') href = `${PATHNAME}/create?copyFrom=${id}`;
		if (isConfirm) href = `${PATHNAME}/${id}/confirm/${key}`;
		return { key, title, icon: Icon, href };
	});
};

export const TahapanListPage = () => {
	const { user, isPending } = useSessionContext();

	const actions = getTahapanActions({ userRole: user?.role });
	const canList = actions.has('list');
	const canCreate = actions.has('create');

	const { data, meta, isLoading, isRefetching, refetch } = usePaginationQuery<TahapanListItem>({
		endpoint: API_PATH,
		queryKey: QUERY_KEYS.all,
		pathname: PATHNAME,
		params: { ...PARAMS },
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
			/>
			<TableSection>
				<TableHeaderSticky>
					<TableRow>
						<TableHead>No.</TableHead>
						<TableHead>Nama Tahapan</TableHead>
						<TableHead>Status Tahap</TableHead>
						<TableHead>Tipe Tahap</TableHead>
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
							<TableCell className='font-medium'>{item.namaTahap}</TableCell>
							<TableCell>{item.statusTahap || '-'}</TableCell>
							<TableCell>{item.tipeTahap || '-'}</TableCell>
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
