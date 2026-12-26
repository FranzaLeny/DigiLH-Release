'use client';

import {
	ArchiveIcon,
	CheckCircle2,
	EyeIcon,
	FileEditIcon,
	LockOpenIcon,
	type LucideIcon,
	PenSquareIcon,
	TrashIcon,
	UserMinusIcon
} from 'lucide-react';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { Loading } from '@/shared/components/ui/loading';
import { Badge } from '@/shared/components/ui/shadcn/badge';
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
import { toTitleCase } from '@/shared/utils/text';
import {
	API_PATH,
	PATHNAME,
	QUERY_KEYS,
	type SkpdAction,
	STATUS_SKPD,
	TITLES
} from '../../constants';
import { getSkpdActions } from '../../service';
import type { SkpdListItem } from '../../types';
import { SkpdJenisBadge } from '../common/skpd-jenis-badge';

const ACTION_ICONS: { key: SkpdAction; Icon: LucideIcon; isConfirm?: boolean }[] = [
	{ key: 'view', Icon: EyeIcon },
	{ key: 'edit', Icon: PenSquareIcon },
	{ key: 'deactivate', Icon: UserMinusIcon, isConfirm: true },
	{ key: 'activate', Icon: LockOpenIcon, isConfirm: true },
	{ key: 'draft', Icon: FileEditIcon, isConfirm: true },
	{ key: 'archive', Icon: ArchiveIcon, isConfirm: true },
	{ key: 'setDefault', Icon: CheckCircle2, isConfirm: true },
	{ key: 'delete', Icon: TrashIcon, isConfirm: true }
];

const PARAMS = { limit: 10 };

const getActionItems = (props: { userRole?: string | null } & SkpdListItem) => {
	const { status, id, userRole, isDefault } = props;
	const actions = getSkpdActions({ status, userRole, isDefault });

	if (actions.size === 0) return null;
	const listTitle = TITLES.list;
	return ACTION_ICONS.filter(({ key }) => actions.has(key)).map(({ key, Icon, isConfirm }) => {
		const title = TITLES[key]?.replace(listTitle, '')?.trim();
		let href = `${PATHNAME}/${id}/${key}`;
		if (isConfirm) href = `${PATHNAME}/${id}/confirm/${key}`;
		return { key, title, icon: Icon, href };
	});
};

export const SkpdListPage = () => {
	const { user } = useSessionContext();
	const actions = getSkpdActions({ userRole: user?.role });
	const { data, meta, isLoading, isRefetching, refetch } = usePaginationQuery<SkpdListItem>({
		endpoint: API_PATH,
		queryKey: QUERY_KEYS.list(),
		pathname: PATHNAME,
		params: PARAMS
	});
	const maxNumber = (data?.length + meta.startNumber)?.toString()?.length;
	return (
		<>
			{isRefetching && <Loading className='absolute z-20' />}
			<TableActionSection
				isRefetching={isRefetching}
				onRefetch={refetch}
				pathname={PATHNAME}
				showCreateButton={actions.has('create')}
				status={{ items: STATUS_SKPD, name: 'status', clearParams: ['page'] }}
			/>
			<TableSection>
				<TableHeaderSticky>
					<TableRow>
						<TableHead>No.</TableHead>
						<TableHead>Nama</TableHead>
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
							<TableCell className='font-medium'>
								<div className='flex items-center gap-2'>
									<span>{toTitleCase(item.nama)}</span>
									<SkpdJenisBadge isSkpd={item.isSkpd} isSubUnit={item.isSubUnit} />
									{item.isDefault === 1 && (
										<Badge
											className='origin-left scale-90 border-green-500 text-green-500 shadow shadow-green-500/50'
											variant='outline'
										>
											Default
										</Badge>
									)}
								</div>
							</TableCell>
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
