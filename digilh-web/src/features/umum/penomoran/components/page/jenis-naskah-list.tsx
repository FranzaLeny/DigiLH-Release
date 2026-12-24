'use client';

import {
	EyeIcon,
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
	JENIS_NASKAH_API_PATH,
	JENIS_NASKAH_PATHNAME,
	JENIS_NASKAH_TITLES,
	type JenisNaskahAction,
	QUERY_KEYS,
	STATUS_JENIS_NASKAH
} from '../../constants';
import { getJenisNaskahActions } from '../../service';
import type { JenisNaskahListItem } from '../../types';

const ACTION_ICONS: { key: JenisNaskahAction; Icon: LucideIcon; isConfirm?: boolean }[] = [
	{ key: 'view', Icon: EyeIcon },
	{ key: 'edit', Icon: PenSquareIcon },
	{ key: 'deactivate', Icon: UserMinusIcon, isConfirm: true },
	{ key: 'activate', Icon: LockOpenIcon, isConfirm: true },
	{ key: 'delete', Icon: TrashIcon, isConfirm: true }
];

const PARAMS = { limit: 10 };

const getActionItems = (props: { userRole?: string | null } & JenisNaskahListItem) => {
	const { status, id, userRole } = props;
	const actions = getJenisNaskahActions({ status, userRole });

	if (actions.size === 0) return null;
	const listTitle = JENIS_NASKAH_TITLES.list;
	return ACTION_ICONS.filter(({ key }) => actions.has(key)).map(({ key, Icon, isConfirm }) => {
		const title = JENIS_NASKAH_TITLES[key]?.replace(listTitle, '');
		let href = `${JENIS_NASKAH_PATHNAME}/${id}/${key}`;
		if (isConfirm) href = `${JENIS_NASKAH_PATHNAME}/${id}/confirm/${key}`;
		return { key, title: title.trim(), icon: Icon, href };
	});
};

export const JenisNaskahListPage = () => {
	const { user } = useSessionContext();
	const { data, meta, isLoading, isRefetching, refetch } = usePaginationQuery<JenisNaskahListItem>({
		endpoint: JENIS_NASKAH_API_PATH,
		queryKey: QUERY_KEYS.jenisNaskahList(),
		params: PARAMS,
		pathname: JENIS_NASKAH_PATHNAME
	});

	const topActions = getJenisNaskahActions({ userRole: user?.role });
	const canCreate = topActions.has('create');

	const maxNumber = (data?.length + meta.startNumber)?.toString()?.length;

	return (
		<>
			{isRefetching && <Loading className='absolute z-20' />}
			<TableActionSection
				isRefetching={isRefetching}
				onRefetch={refetch}
				pathname={JENIS_NASKAH_PATHNAME}
				showCreateButton={canCreate}
				status={{ items: STATUS_JENIS_NASKAH, name: 'status', clearParams: ['page'] }}
			/>
			<TableSection>
				<TableHeaderSticky>
					<TableRow>
						<TableHead>No.</TableHead>
						<TableHead>Nama Jenis Naskah</TableHead>
						<TableHead>Kode</TableHead>
						<TableHead className='text-center'>Terpusat</TableHead>
						<TableHead>Deskripsi</TableHead>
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
							<TableCell className='font-medium'>{item.nama}</TableCell>
							<TableCell className='font-mono'>{item.kode || '-'}</TableCell>
							<TableCell className='text-center'>
								<Badge variant={item.isTerpusat ? 'default' : 'secondary'}>
									{item.isTerpusat ? 'Terpusat' : 'Per SKPD'}
								</Badge>
							</TableCell>
							<TableCell>{item.deskripsi || '-'}</TableCell>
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
