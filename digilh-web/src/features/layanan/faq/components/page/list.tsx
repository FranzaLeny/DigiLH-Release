'use client';

import {
	ArchiveIcon,
	EyeIcon,
	FileEditIcon,
	HelpCircleIcon,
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
	type FaqAction,
	PATHNAME,
	QUERY_KEYS,
	STATUS_FAQ,
	TITLES
} from '../../constants';
import { getFaqActions } from '../../service';
import type { FaqListItem } from '../../types';

const ACTION_ICONS: { key: FaqAction; Icon: LucideIcon; isConfirm?: boolean }[] = [
	{ key: 'view', Icon: EyeIcon },
	{ key: 'edit', Icon: PenSquareIcon },
	{ key: 'deactivate', Icon: UserMinusIcon, isConfirm: true },
	{ key: 'activate', Icon: LockOpenIcon, isConfirm: true },
	{ key: 'draft', Icon: FileEditIcon, isConfirm: true },
	{ key: 'archive', Icon: ArchiveIcon, isConfirm: true },
	{ key: 'delete', Icon: TrashIcon, isConfirm: true }
];

const PARAMS = { limit: 10 };

const getActionItems = (props: { userRole?: string | null } & FaqListItem) => {
	const { status, id, userRole } = props;
	const actions = getFaqActions({ status, userRole });

	if (actions.size === 0) return null;
	const listTitle = TITLES.list;
	return ACTION_ICONS.filter(({ key }) => actions.has(key)).map(({ key, Icon, isConfirm }) => {
		const title = TITLES[key]?.replace(listTitle, '')?.trim();
		let href = `${PATHNAME}/${id}/${key}`;
		if (isConfirm) href = `${PATHNAME}/${id}/confirm/${key}`;
		return { key, title, icon: Icon, href };
	});
};

export const FaqListPage = () => {
	const { user } = useSessionContext();
	const canCreate = getFaqActions({ userRole: user?.role }).has('create');
	const { data, meta, isLoading, isRefetching, refetch } = usePaginationQuery<FaqListItem>({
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
				status={{ items: STATUS_FAQ, name: 'status', clearParams: ['page'] }}
			/>
			<TableSection>
				<TableHeaderSticky>
					<TableRow>
						<TableHead>No.</TableHead>
						<TableHead>Pertanyaan & Jawaban</TableHead>
						<TableHead>Kategori</TableHead>
						<TableHead className='text-center'>Urutan</TableHead>
						<TableHead className='text-center'>Status</TableHead>
						<TableHead className='text-right'>Aksi</TableHead>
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
							<TableCell className='max-w-md font-medium'>
								<div className='flex items-start gap-2.5'>
									<div className='mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-emerald-800/20 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-emerald-300'>
										<HelpCircleIcon className='h-4 w-4' />
									</div>
									<div className='flex flex-col gap-1'>
										<span className='line-clamp-2 text-sm leading-snug font-semibold'>{item.pertanyaan}</span>
										<p className='text-muted-foreground line-clamp-2 text-xs leading-relaxed'>
											{item.jawaban}
										</p>
									</div>
								</div>
							</TableCell>
							<TableCell className='text-xs'>
								<Badge variant='outline'>{item.kategori || 'Umum'}</Badge>
							</TableCell>
							<TableCell className='text-center font-mono text-xs'>{item.urutan ?? 0}</TableCell>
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
