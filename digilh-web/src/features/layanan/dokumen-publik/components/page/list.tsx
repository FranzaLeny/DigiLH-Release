'use client';

import {
	ArchiveIcon,
	EyeIcon,
	FileEditIcon,
	GlobeIcon,
	type LucideIcon,
	PenSquareIcon,
	TrashIcon
} from 'lucide-react';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { getPermissions } from '@/features/sistem/auth/service';
import { Loading } from '@/shared/components/ui/loading';
import { StatusBadge } from '@/shared/components/ui/status';
import {
	CreateButton,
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
	type DokumenPublikAction,
	PATHNAME,
	QUERY_KEYS,
	STATUS_DOKUMEN_PUBLIK,
	TITLES
} from '../../constants';
import { getDokumenPublikActions } from '../../service';
import type { DokumenPublikListItem } from '../../types';

const ACTION_ICONS: { key: DokumenPublikAction; Icon: LucideIcon; isConfirm?: boolean }[] = [
	{ key: 'view', Icon: EyeIcon },
	{ key: 'edit', Icon: PenSquareIcon },
	{ key: 'publish', Icon: GlobeIcon, isConfirm: true },
	{ key: 'archive', Icon: ArchiveIcon, isConfirm: true },
	{ key: 'draft', Icon: FileEditIcon, isConfirm: true },
	{ key: 'delete', Icon: TrashIcon, isConfirm: true }
];

const PARAMS = { limit: 10 };

const getActionItems = (props: { userRole?: string | null } & DokumenPublikListItem) => {
	const { status, id, userRole } = props;
	const actions = getDokumenPublikActions({ status, userRole });

	if (actions.size === 0) return null;
	const listTitle = TITLES.list;
	return ACTION_ICONS.filter(({ key }) => actions.has(key)).map(({ key, Icon, isConfirm }) => {
		const title = TITLES[key]?.replace(listTitle, '');
		let href = `${PATHNAME}/${id}/${key}`;
		if (isConfirm) href = `${PATHNAME}/${id}/confirm/${key}`;
		return { key, title: title.trim(), icon: Icon, href };
	});
};

export const DokumenPublikListPage = () => {
	const { user } = useSessionContext();
	const actions = getDokumenPublikActions({ userRole: user?.role });
	const canCreate = actions.has('create');
	const canCreateKategori = getPermissions('kategori_dokumen', user?.role).has('create');

	const { data, meta, isLoading, isRefetching, refetch } = usePaginationQuery<DokumenPublikListItem>(
		{ endpoint: API_PATH, queryKey: QUERY_KEYS.list(), pathname: PATHNAME, params: PARAMS }
	);
	const maxNumber = (data?.length + meta.startNumber)?.toString()?.length;

	return (
		<>
			{isRefetching && <Loading className='absolute z-20' />}
			<TableActionSection
				extraActions={
					canCreateKategori ? (
						<CreateButton disabled={isRefetching} href={`${PATHNAME}/create/kategori`} variant='outline'>
							Tambah Kategori
						</CreateButton>
					) : undefined
				}
				isRefetching={isRefetching}
				onRefetch={refetch}
				pathname={PATHNAME}
				showCreateButton={canCreate}
				status={{
					items: STATUS_DOKUMEN_PUBLIK,
					multiple: false,
					name: 'status',
					clearParams: ['page']
				}}
			/>
			<TableSection>
				<TableHeaderSticky>
					<TableRow>
						<TableHead>No.</TableHead>
						<TableHead>Kategori</TableHead>
						<TableHead>Judul Dokumen</TableHead>
						<TableHead>Nomor Dokumen</TableHead>
						<TableHead>Tahun</TableHead>
						<TableHead>Ukuran</TableHead>
						<TableHead>Unduhan</TableHead>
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
							<TableCell className='text-xs font-medium'>{item.kategori?.nama || '-'}</TableCell>
							<TableCell className='min-w-64 font-medium whitespace-normal'>{item.judul}</TableCell>
							<TableCell className='font-mono text-xs'>{item.nomorDokumen || '-'}</TableCell>
							<TableCell className='text-xs'>{item.tahun}</TableCell>
							<TableCell className='text-xs'>{item.fileUkuran || '-'}</TableCell>
							<TableCell className='font-mono text-xs'>{item.downloadCount}</TableCell>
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
