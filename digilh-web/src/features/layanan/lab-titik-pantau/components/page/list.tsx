'use client';

import {
	CheckCircleIcon,
	EyeIcon,
	type LucideIcon,
	MapPinIcon,
	PenSquareIcon,
	TrashIcon,
	UserMinusIcon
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
import {
	API_PATH,
	type LabTitikPantauAction,
	PATHNAME,
	QUERY_KEYS,
	STATUS_LAB_TITIK_PANTAU,
	TITLES
} from '../../constants';
import { getLabTitikPantauActions } from '../../service';
import type { LabTitikPantauListItem } from '../../types';

const ACTION_ICONS: { key: LabTitikPantauAction; Icon: LucideIcon; isConfirm?: boolean }[] = [
	{ key: 'view', Icon: EyeIcon },
	{ key: 'edit', Icon: PenSquareIcon },
	{ key: 'activate', Icon: CheckCircleIcon, isConfirm: true },
	{ key: 'deactivate', Icon: UserMinusIcon, isConfirm: true },
	{ key: 'delete', Icon: TrashIcon, isConfirm: true }
];

const PARAMS = { limit: 10 };

const getActionItems = (props: { userRole?: string | null } & LabTitikPantauListItem) => {
	const { id, status, userRole } = props;
	const actions = getLabTitikPantauActions({ userRole, status });

	if (actions.size === 0) return null;
	return ACTION_ICONS.filter(({ key }) => actions.has(key)).map(({ key, Icon, isConfirm }) => {
		const title = TITLES[key] || key;
		let href = `${PATHNAME}/${id}/${key}`;
		if (isConfirm) href = `${PATHNAME}/${id}/confirm/${key}`;
		return { key, title, icon: Icon, href };
	});
};

export const LabTitikPantauListPage = () => {
	const { user, isPending } = useSessionContext();
	const { data, meta, isLoading, isRefetching, refetch } =
		usePaginationQuery<LabTitikPantauListItem>({
			endpoint: API_PATH,
			queryKey: QUERY_KEYS.list(),
			pathname: PATHNAME,
			params: PARAMS
		});

	if (isPending) return <PageLoading />;

	const actions = getLabTitikPantauActions({ userRole: user?.role });
	if (!actions.has('list')) return notFound();

	const canCreate = actions.has('create');
	const maxNumber = ((data?.length ?? 0) + meta.startNumber)?.toString()?.length;

	return (
		<>
			{isRefetching && <Loading className='absolute z-20' />}
			<TableActionSection
				isRefetching={isRefetching}
				onRefetch={refetch}
				pathname={PATHNAME}
				showCreateButton={canCreate}
				status={{
					items: STATUS_LAB_TITIK_PANTAU,
					multiple: false,
					name: 'status',
					clearParams: ['page']
				}}
			/>
			<TableSection>
				<TableHeaderSticky>
					<TableRow>
						<TableHead>No.</TableHead>
						<TableHead>Nama Lokasi / Titik Pantau</TableHead>
						<TableHead>Alamat</TableHead>
						<TableHead>Koordinat GPS</TableHead>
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
							<TableCell className='text-muted-foreground text-xs'>{item.alamat || '-'}</TableCell>
							<TableCell>
								<div className='text-muted-foreground flex items-center gap-1 font-mono text-xs'>
									<MapPinIcon className='text-primary size-3.5 shrink-0' />
									<span>
										{item.latitude && item.longitude ? `${item.latitude}, ${item.longitude}` : '-'}
									</span>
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
