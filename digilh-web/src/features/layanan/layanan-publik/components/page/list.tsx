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
	type LayananPublikAction,
	PATHNAME,
	QUERY_KEYS,
	STATUS_LAYANAN_PUBLIK,
	TITLES
} from '../../constants';
import { getLayananPublikActions } from '../../service';
import type { LayananPublikListItem } from '../../types';

const ACTION_ICONS: { key: LayananPublikAction; Icon: LucideIcon; isConfirm?: boolean }[] = [
	{ key: 'view', Icon: EyeIcon },
	{ key: 'edit', Icon: PenSquareIcon },
	{ key: 'deactivate', Icon: UserMinusIcon, isConfirm: true },
	{ key: 'activate', Icon: LockOpenIcon, isConfirm: true },
	{ key: 'draft', Icon: FileEditIcon, isConfirm: true },
	{ key: 'archive', Icon: ArchiveIcon, isConfirm: true },
	{ key: 'delete', Icon: TrashIcon, isConfirm: true }
];

const PARAMS = { limit: 10 };

const getActionItems = (props: { userRole?: string | null } & LayananPublikListItem) => {
	const { status, id, userRole } = props;
	const actions = getLayananPublikActions({ status, userRole });

	if (actions.size === 0) return null;
	const listTitle = TITLES.list;
	return ACTION_ICONS.filter(({ key }) => actions.has(key)).map(({ key, Icon, isConfirm }) => {
		const title = TITLES[key]?.replace(listTitle, '')?.trim();
		let href = `${PATHNAME}/${id}/${key}`;
		if (isConfirm) href = `${PATHNAME}/${id}/confirm/${key}`;
		return { key, title, icon: Icon, href };
	});
};

export const LayananPublikListPage = () => {
	const { user } = useSessionContext();
	const canCreate = getLayananPublikActions({ userRole: user?.role }).has('create');
	const { data, meta, isLoading, isRefetching, refetch } = usePaginationQuery<LayananPublikListItem>(
		{ endpoint: API_PATH, queryKey: QUERY_KEYS.list(), pathname: PATHNAME, params: PARAMS }
	);
	const maxNumber = ((data?.length ?? 0) + meta.startNumber)?.toString()?.length;

	return (
		<>
			{isRefetching && <Loading className='absolute z-20' />}
			<TableActionSection
				isRefetching={isRefetching}
				onRefetch={refetch}
				pathname={PATHNAME}
				showCreateButton={canCreate}
				status={{ items: STATUS_LAYANAN_PUBLIK, name: 'status', clearParams: ['page'] }}
			/>
			<TableSection>
				<TableHeaderSticky>
					<TableRow>
						<TableHead>No.</TableHead>
						<TableHead>Standar Layanan Publik</TableHead>
						<TableHead>Sasaran & Waktu</TableHead>
						<TableHead>Syarat & Prosedur</TableHead>
						<TableHead className='text-center'>Urutan</TableHead>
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
								<div className='flex flex-col gap-1'>
									<span className='text-sm font-semibold'>{item.nama}</span>
									<p className='text-muted-foreground line-clamp-1 max-w-md text-xs'>{item.deskripsi}</p>
								</div>
							</TableCell>
							<TableCell>
								<div className='flex flex-col gap-0.5 text-xs'>
									<span className='text-foreground font-medium'>{item.sasaran || '-'}</span>
									<span className='text-xs text-emerald-800 dark:text-emerald-400'>
										{item.waktuProses || '-'}
									</span>
								</div>
							</TableCell>
							<TableCell>
								<div className='flex flex-col gap-0.5 text-xs'>
									<span className='text-muted-foreground'>
										{item.persyaratan?.length ?? 0} Berkas Dokumen
									</span>
									<span className='text-muted-foreground'>{item.prosedur?.length ?? 0} Tahap Prosedur</span>
								</div>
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
