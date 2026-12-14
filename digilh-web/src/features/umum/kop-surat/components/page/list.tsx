'use client';

import {
	ArchiveIcon,
	CheckCircle2,
	CopyIcon,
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
	TableHeadSort,
	TablePaginationSection,
	TableRow,
	TableSection
} from '@/shared/components/ui/table-data';
import { usePaginationQuery } from '@/shared/hooks/use-pagination-query';
import {
	API_PATH,
	type KopSuratAction,
	PATHNAME,
	QUERY_KEYS,
	STATUS_KOP_SURAT,
	TITLES
} from '../../constants';
import { getKopSuratActions } from '../../service';
import type { KopSuratListItem } from '../../types';

const ACTION_ICONS: { key: KopSuratAction; Icon: LucideIcon; isConfirm?: boolean }[] = [
	{ key: 'view', Icon: EyeIcon },
	{ key: 'copy', Icon: CopyIcon },
	{ key: 'edit', Icon: PenSquareIcon },
	{ key: 'deactivate', Icon: UserMinusIcon, isConfirm: true },
	{ key: 'activate', Icon: LockOpenIcon, isConfirm: true },
	{ key: 'setDefault', Icon: CheckCircle2, isConfirm: true },
	{ key: 'draft', Icon: FileEditIcon, isConfirm: true },
	{ key: 'archive', Icon: ArchiveIcon, isConfirm: true },
	{ key: 'delete', Icon: TrashIcon, isConfirm: true }
];

const PARAMS = { limit: 10 };

const getActionItems = (props: { userRole?: string | null } & KopSuratListItem) => {
	const { status, id, userRole, isDefault } = props;
	const actions = getKopSuratActions({ status, userRole, isDefault });

	if (actions.size === 0) return null;
	const listTitle = TITLES.list;
	return ACTION_ICONS.filter(({ key }) => actions.has(key)).map(({ key, Icon, isConfirm }) => {
		const title = TITLES[key]?.replace(listTitle, '')?.trim();
		let href = `${PATHNAME}/${id}/${key}`;
		if (key === 'copy') href = `${PATHNAME}/create?copyFrom=${id}`;
		if (isConfirm) href = `${PATHNAME}/${id}/confirm/${key}`;
		return { key, title, icon: Icon, href };
	});
};

export const KopSuratListPage = () => {
	const { user } = useSessionContext();
	const actions = getKopSuratActions({ userRole: user?.role });
	const { data, meta, isLoading, isRefetching, refetch } = usePaginationQuery<KopSuratListItem>({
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
				status={{ items: STATUS_KOP_SURAT, name: 'status', clearParams: ['page'] }}
			/>
			<TableSection>
				<TableHeaderSticky>
					<TableRow>
						<TableHead>No.</TableHead>
						<TableHeadSort columnName='nama' disableWhenSearch={false}>
							Nama
						</TableHeadSort>
						<TableHead>Jenis</TableHead>
						<TableHeadSort columnName='status' disableWhenSearch={false}>
							Status
						</TableHeadSort>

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
									<span>{item.nama}</span>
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
							<TableCell className='font-medium'>
								{item.jenis === 1 ? 'Kop Dinas' : 'Kop Garuda'}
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
