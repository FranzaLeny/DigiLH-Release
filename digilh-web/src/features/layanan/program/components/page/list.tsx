'use client';

import {
	ArchiveIcon,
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
import {
	API_PATH,
	PATHNAME,
	type ProgramAction,
	QUERY_KEYS,
	STATUS_PROGRAM,
	TITLE,
	TITLES
} from '../../constants';
import { getProgramActions } from '../../service';
import type { ProgramListItem } from '../../types';

const ACTION_ICONS: { key: ProgramAction; Icon: LucideIcon; isConfirm?: boolean }[] = [
	{ key: 'view', Icon: EyeIcon },
	{ key: 'edit', Icon: PenSquareIcon },
	{ key: 'deactivate', Icon: UserMinusIcon, isConfirm: true },
	{ key: 'activate', Icon: LockOpenIcon, isConfirm: true },
	{ key: 'draft', Icon: FileEditIcon, isConfirm: true },
	{ key: 'archive', Icon: ArchiveIcon, isConfirm: true },
	{ key: 'delete', Icon: TrashIcon, isConfirm: true }
];

const PARAMS = { limit: 10 };

const getActionItems = (props: { userRole?: string | null } & ProgramListItem) => {
	const { status, id, userRole } = props;
	const actions = getProgramActions({ status, userRole });

	if (actions.size === 0) return null;
	return ACTION_ICONS.filter(({ key }) => actions.has(key)).map(({ key, Icon, isConfirm }) => {
		const title = TITLES[key]?.replace(TITLE, '')?.trim();
		let href = `${PATHNAME}/${id}/${key}`;
		if (isConfirm) href = `${PATHNAME}/${id}/confirm/${key}`;
		return { key, title, icon: Icon, href };
	});
};

export const ProgramListPage = () => {
	const { user } = useSessionContext();
	const canCreate = getProgramActions({ userRole: user?.role }).has('create');
	const { data, meta, isLoading, isRefetching, refetch } = usePaginationQuery<ProgramListItem>({
		endpoint: API_PATH,
		queryKey: QUERY_KEYS.list(),
		pathname: PATHNAME,
		params: PARAMS
	});
	const maxNumber = ((data?.length ?? 0) + meta.startNumber)?.toString()?.length;

	return (
		<>
			{isRefetching && <Loading className='absolute z-20' />}
			<TableActionSection
				isRefetching={isRefetching}
				onRefetch={refetch}
				pathname={PATHNAME}
				showCreateButton={canCreate}
				status={{ items: STATUS_PROGRAM, name: 'status', clearParams: ['page'] }}
			/>
			<TableSection>
				<TableHeaderSticky>
					<TableRow>
						<TableHead>No.</TableHead>
						<TableHead>Program & Inisiatif</TableHead>
						<TableHead>Kategori</TableHead>
						<TableHead>Pencapaian / Highlight</TableHead>
						<TableHead>Target Wilayah</TableHead>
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
								<div className='flex flex-col gap-0.5'>
									<span className='font-semibold'>{item.judul}</span>
									<span className='text-muted-foreground font-mono text-xs'>Slug: {item.slug}</span>
								</div>
							</TableCell>
							<TableCell>
								<Badge className='capitalize' variant='outline'>
									{item.kategori}
								</Badge>
							</TableCell>
							<TableCell>
								<div className='text-xs font-medium text-emerald-800 dark:text-emerald-300'>
									{item.highlight}
								</div>
							</TableCell>
							<TableCell className='text-muted-foreground text-xs'>{item.targetWilayah || '-'}</TableCell>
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
