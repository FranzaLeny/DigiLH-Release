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
import { SkpdSearchParam } from '@/features/umum/skpd/components/common/field-skpd';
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
import { useTahun } from '@/shared/hooks/use-tahun';
import {
	API_PATH,
	KATEGORI_PENOMORAN_OPTIONS,
	PATHNAME,
	type PenomoranAction,
	QUERY_KEYS,
	STATUS_PENOMORAN,
	TITLES
} from '../../constants';
import { getPenomoranActions } from '../../service';
import type { PenomoranListItem } from '../../types';
import { DialogSalinTahun } from '../common/dialog-salin-tahun';
import { formatJenisNaskahLabel, JenisNaskahSearchParam } from '../common/field-jenis-naskah';

const ACTION_ICONS: { key: PenomoranAction; Icon: LucideIcon; isConfirm?: boolean }[] = [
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

const getActionItems = (props: { userRole?: string | null } & PenomoranListItem) => {
	const { status, id, userRole } = props;
	const actions = getPenomoranActions({ status, userRole });

	if (actions.size === 0) return null;
	const listTitle = TITLES.list;
	return ACTION_ICONS.filter(({ key }) => actions.has(key)).map(({ key, Icon, isConfirm }) => {
		const title = TITLES[key]?.replace(listTitle, '');
		let href = `${PATHNAME}/${id}/${key}`;
		if (isConfirm) href = `${PATHNAME}/${id}/confirm/${key}`;
		return { key, title: title.trim(), icon: Icon, href };
	});
};

export const PenomoranListPage = () => {
	const { tahun } = useTahun();
	const { user } = useSessionContext();
	const { data, meta, isLoading, isRefetching, refetch } = usePaginationQuery<PenomoranListItem>({
		endpoint: API_PATH,
		queryKey: QUERY_KEYS.list(),
		params: { ...PARAMS, tahun },
		pathname: PATHNAME
	});

	const topActions = getPenomoranActions({ userRole: user?.role });
	const canCreate = topActions.has('create');

	const maxNumber = (data?.length + meta.startNumber)?.toString()?.length;
	return (
		<>
			{isRefetching && <Loading className='absolute z-20' />}
			<TableActionSection
				extraActions={canCreate && <DialogSalinTahun defaultTahun={tahun} disabled={isRefetching} />}
				isRefetching={isRefetching}
				onRefetch={refetch}
				pathname={PATHNAME}
				showCreateButton={canCreate}
				status={{ items: STATUS_PENOMORAN, name: 'status', clearParams: ['page'] }}
				tahun={{ clearParams: ['page'], defaultValue: tahun, multiple: false }}
			>
				<SkpdSearchParam clearParams={['page']} multiple={false} params={{ usedBy: 'penomoran' }} />
				<JenisNaskahSearchParam label='Jenis' />
			</TableActionSection>
			<TableSection>
				<TableHeaderSticky>
					<TableRow>
						<TableHead>No.</TableHead>
						<TableHead>Nama Penomoran Surat</TableHead>
						<TableHead>Kategori</TableHead>
						<TableHead>Jenis Naskah</TableHead>
						<TableHead>Template</TableHead>
						<TableHead>Kode</TableHead>
						<TableHead>Kode SKPD</TableHead>
						<TableHead className='text-center'>No. Urut</TableHead>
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
							<TableCell>
								{KATEGORI_PENOMORAN_OPTIONS.find((k) => k.value === item.kategori)?.label ||
									item.kategori ||
									'-'}
							</TableCell>
							<TableCell>{formatJenisNaskahLabel(item.jenisNaskah) || '-'}</TableCell>
							<TableCell className='text-xs'>{item.template?.replaceAll('/', ' / ') || '-'}</TableCell>
							<TableCell>{item.kode || '-'}</TableCell>
							<TableCell>{item.kodeSkpd || '-'}</TableCell>
							<TableCell className='text-center font-mono'>{item.nomorUrut ?? 0}</TableCell>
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
