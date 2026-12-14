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

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { Loading } from '@/shared/components/ui/loading';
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
import { API_PATH, PATHNAME, QUERY_KEYS, type SatuanAction, TITLES } from '../../constants';
import { getSatuanActions } from '../../service';
import type { SatuanPerencanaanListItem } from '../../types';

const ACTION_ICONS: { key: SatuanAction; Icon: LucideIcon; isConfirm?: boolean }[] = [
	{ key: 'view', Icon: EyeIcon },
	{ key: 'edit', Icon: PenSquareIcon },
	{ key: 'delete', Icon: TrashIcon, isConfirm: true },
	{ key: 'lock', Icon: LockIcon, isConfirm: true },
	{ key: 'activate', Icon: CheckCircleIcon, isConfirm: true },
	{ key: 'draft', Icon: FileEditIcon, isConfirm: true }
];

const PARAMS = { limit: 10, sort: 'namaSatuan' };

const getActionItems = (props: { userRole?: string | null } & SatuanPerencanaanListItem) => {
	const { id, status, userRole } = props;
	const actions = getSatuanActions({ userRole, status });

	if (actions.size === 0) return null;
	return ACTION_ICONS.filter(({ key }) => actions.has(key)).map(({ key, Icon, isConfirm }) => {
		const title = TITLES[key] || key;
		let href = `${PATHNAME}/${id}/${key}`;
		if (isConfirm) href = `${PATHNAME}/${id}/confirm/${key}`;
		return { key, title, icon: Icon, href };
	});
};

export const SatuanListPage = () => {
	const { user } = useSessionContext();

	const { data, meta, isLoading, isRefetching, refetch } =
		usePaginationQuery<SatuanPerencanaanListItem>({
			endpoint: API_PATH,
			queryKey: QUERY_KEYS.all,
			pathname: PATHNAME,
			params: PARAMS
		});

	const maxNumber = (data?.length + meta.startNumber)?.toString()?.length;

	return (
		<>
			{isRefetching && <Loading className='absolute z-20' />}
			<TableActionSection isRefetching={isRefetching} onRefetch={refetch} pathname={PATHNAME} />
			<TableSection>
				<TableHeaderSticky>
					<TableRow>
						<TableHead>No.</TableHead>
						<TableHead>Nama Satuan</TableHead>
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
							<TableCell className='font-medium'>{item.namaSatuan}</TableCell>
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
