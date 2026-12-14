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
	TablePaginationSection,
	TableRow,
	TableSection
} from '@/shared/components/ui/table-data';
import { STATUS } from '@/shared/constants/status';
import { usePaginationQuery } from '@/shared/hooks/use-pagination-query';
import {
	API_PATH,
	PATHNAME,
	type PangkatGolonganAction,
	QUERY_KEYS,
	STATUS_PANGKAT_GOLONGAN,
	TITLES
} from '../../constants';
import { getPangkatGolonganActions } from '../../service';
import type { PangkatGolonganListItem } from '../../types';

const ACTION_ICONS: { key: PangkatGolonganAction; Icon: LucideIcon; isConfirm?: boolean }[] = [
	{ key: 'view', Icon: EyeIcon },
	{ key: 'edit', Icon: PenSquareIcon },
	{ key: 'deactivate', Icon: UserMinusIcon, isConfirm: true },
	{ key: 'activate', Icon: LockOpenIcon, isConfirm: true },
	{ key: 'lock', Icon: LockIcon, isConfirm: true },
	{ key: 'draft', Icon: FileEditIcon, isConfirm: true },
	{ key: 'archive', Icon: ArchiveIcon, isConfirm: true },
	{ key: 'delete', Icon: TrashIcon, isConfirm: true }
];

const PARAMS = { limit: 10, status: [STATUS.ACTIVE] };

const getActionItems = (props: { userRole?: string | null } & PangkatGolonganListItem) => {
	const { status, kode, userRole } = props;
	const actions = getPangkatGolonganActions({ status, userRole });
	if (actions.size === 0) return null;
	const listTitle = TITLES.list;
	return ACTION_ICONS.filter(({ key }) => actions.has(key)).map(({ key, Icon, isConfirm }) => {
		const title = TITLES[key]?.replace(listTitle, '')?.trim();
		let href = `${PATHNAME}/${kode}/${key}`;
		if (isConfirm) href = `${PATHNAME}/${kode}/confirm/${key}`;
		return { key, title, icon: Icon, href };
	});
};

export const PangkatGolonganListPage = () => {
	const { user } = useSessionContext();
	const actions = getPangkatGolonganActions({ userRole: user?.role });
	const { data, meta, isLoading, isRefetching, refetch } =
		usePaginationQuery<PangkatGolonganListItem>({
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
				status={{ items: STATUS_PANGKAT_GOLONGAN, name: 'status', clearParams: ['page'] }}
			/>
			<TableSection>
				<TableHeaderSticky>
					<TableRow>
						<TableHead>No.</TableHead>
						<TableHead>Golongan/Ruang</TableHead>
						<TableHead>Pangkat</TableHead>
						<TableHead>Keterangan</TableHead>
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
					rowKey='kode'
					skeletonRows={meta.limit}
					startNumber={meta.startNumber}
				>
					{(item) => (
						<>
							<TableCell className='font-medium'>
								{item.golongan} {item.ruang ? `(${item.ruang})` : ''}
							</TableCell>
							<TableCell className='font-medium'>{item.pangkat}</TableCell>
							<TableCell className='font-medium'>{item.keterangan}</TableCell>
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
