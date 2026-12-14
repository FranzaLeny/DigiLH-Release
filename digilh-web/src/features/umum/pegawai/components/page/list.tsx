'use client';

import {
	ArchiveIcon,
	EyeIcon,
	FileEditIcon,
	LockIcon,
	LockOpenIcon,
	type LucideIcon,
	PenSquareIcon,
	TrashIcon,
	UserMinusIcon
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
	TableHeadSort,
	TablePaginationSection,
	TableRow,
	TableSection
} from '@/shared/components/ui/table-data';
import { usePaginationQuery } from '@/shared/hooks/use-pagination-query';
import {
	API_PATH,
	PATHNAME,
	type PegawaiAction,
	QUERY_KEYS,
	STATUS_PEGAWAI,
	TITLES
} from '../../constants';
import { getPegawaiActions } from '../../service';
import type { PegawaiListItem } from '../../types';

const ACTION_ICONS: { key: PegawaiAction; Icon: LucideIcon; isConfirm?: boolean }[] = [
	{ key: 'view', Icon: EyeIcon },
	{ key: 'edit', Icon: PenSquareIcon },
	{ key: 'deactivate', Icon: UserMinusIcon, isConfirm: true },
	{ key: 'activate', Icon: LockOpenIcon, isConfirm: true },
	{ key: 'lock', Icon: LockIcon, isConfirm: true },
	{ key: 'draft', Icon: FileEditIcon, isConfirm: true },
	{ key: 'archive', Icon: ArchiveIcon, isConfirm: true },
	{ key: 'delete', Icon: TrashIcon, isConfirm: true }
];

const PARAMS = { limit: 10 };

const getActionItems = (props: { userRole?: string | null } & PegawaiListItem) => {
	const { status, id, userRole } = props;
	const actions = getPegawaiActions({ status, userRole });

	if (actions.size === 0) return null;
	const listTitle = TITLES.list;
	return ACTION_ICONS.filter(({ key }) => actions.has(key)).map(({ key, Icon, isConfirm }) => {
		const title = TITLES[key]?.replace(listTitle, '')?.trim();
		let href = `${PATHNAME}/${id}/${key}`;
		if (isConfirm) href = `${PATHNAME}/${id}/confirm/${key}`;
		return { key, title, icon: Icon, href };
	});
};

export const PegawaiListPage = () => {
	const { user } = useSessionContext();
	const actions = getPegawaiActions({ userRole: user?.role });
	const { data, meta, isLoading, isRefetching, refetch } = usePaginationQuery<PegawaiListItem>({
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
				status={{ items: STATUS_PEGAWAI, name: 'status', clearParams: ['page'] }}
			/>
			<TableSection>
				<TableHeaderSticky>
					<TableRow>
						<TableHead>No.</TableHead>
						<TableHeadSort columnName='name'>Nama</TableHeadSort>
						<TableHead>NIP</TableHead>
						<TableHead>Jabatan/SKPD</TableHead>
						<TableHeadSort className='text-center' columnName='status'>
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
							<TableCell className='font-medium'>{item.nama}</TableCell>
							<TableCell className='font-medium'>{item.nip || '-'}</TableCell>
							<TableCell className='font-medium'>
								<div className='flex flex-col'>
									<span>{item.jabatan || '-'}</span>
									<span className='text-muted-foreground text-xs'>{item.namaSkpd}</span>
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
