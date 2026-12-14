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
	type KinerjaAction,
	PATHNAME,
	QUERY_KEYS,
	STATUS_KINERJA,
	TITLES
} from '../../constants';
import { getKinerjaActions } from '../../service';
import type { KinerjaListItem } from '../../types';

const ACTION_ICONS: { key: KinerjaAction; Icon: LucideIcon; isConfirm?: boolean }[] = [
	{ key: 'view', Icon: EyeIcon },
	{ key: 'edit', Icon: PenSquareIcon },
	{ key: 'deactivate', Icon: UserMinusIcon, isConfirm: true },
	{ key: 'activate', Icon: LockOpenIcon, isConfirm: true },
	{ key: 'draft', Icon: FileEditIcon, isConfirm: true },
	{ key: 'archive', Icon: ArchiveIcon, isConfirm: true },
	{ key: 'delete', Icon: TrashIcon, isConfirm: true }
];

const PARAMS = { limit: 10 };

const getActionItems = (props: { userRole?: string | null } & KinerjaListItem) => {
	const { status, id, userRole } = props;
	const actions = getKinerjaActions({ status, userRole });

	if (actions.size === 0) return null;
	const listTitle = TITLES.list;
	return ACTION_ICONS.filter(({ key }) => actions.has(key)).map(({ key, Icon, isConfirm }) => {
		const title = TITLES[key]?.replace(listTitle, '')?.trim();
		let href = `${PATHNAME}/${id}/${key}`;
		if (isConfirm) href = `${PATHNAME}/${id}/confirm/${key}`;
		return { key, title, icon: Icon, href };
	});
};

export const KinerjaListPage = () => {
	const { user } = useSessionContext();
	const canCreate = getKinerjaActions({ userRole: user?.role }).has('create');
	const { data, meta, isLoading, isRefetching, refetch } = usePaginationQuery<KinerjaListItem>({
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
				status={{ items: STATUS_KINERJA, name: 'status', clearParams: ['page'] }}
			/>
			<TableSection>
				<TableHeaderSticky>
					<TableRow>
						<TableHead>No.</TableHead>
						<TableHead>Indikator Lingkungan</TableHead>
						<TableHead>Skor / Nilai</TableHead>
						<TableHead>Status Mutu</TableHead>
						<TableHead>Periode</TableHead>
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
									<span className='text-muted-foreground font-mono text-xs uppercase'>
										Kode: {item.kode}
									</span>
								</div>
							</TableCell>
							<TableCell>
								<div className='text-sm font-bold'>
									{item.nilai} <span className='text-muted-foreground text-xs'>{item.satuan}</span>
								</div>
							</TableCell>
							<TableCell>
								<Badge className='capitalize' variant='outline'>
									{item.statusLabel}
								</Badge>
							</TableCell>
							<TableCell className='text-muted-foreground text-xs'>{item.periode}</TableCell>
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
