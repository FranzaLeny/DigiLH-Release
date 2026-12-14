'use client';

import { EyeIcon, type LucideIcon, PenSquareIcon, TrashIcon } from 'lucide-react';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { Loading } from '@/shared/components/ui/loading';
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
import { type AkunAction, API_PATH, PATHNAME, QUERY_KEYS, TITLES } from '../../constants';
import { getAkunActions } from '../../service';
import type { AkunPerencanaanListItem } from '../../types';

const ACTION_ICONS: { key: AkunAction; Icon: LucideIcon; isConfirm?: boolean }[] = [
	{ key: 'view', Icon: EyeIcon },
	{ key: 'edit', Icon: PenSquareIcon },
	{ key: 'delete', Icon: TrashIcon, isConfirm: true }
];

const PARAMS = { limit: 10, sort: 'kodeAkun' };

const getActionItems = (props: { userRole?: string | null } & AkunPerencanaanListItem) => {
	const { id, userRole } = props;
	const actions = getAkunActions({ userRole });

	if (actions.size === 0) return null;
	const listTitle = TITLES.list;
	return ACTION_ICONS.filter(({ key }) => actions.has(key)).map(({ key, Icon, isConfirm }) => {
		const title = TITLES[key]?.replace(listTitle, '')?.trim();
		let href = `${PATHNAME}/${id}/${key}`;
		if (isConfirm) href = `${PATHNAME}/${id}/confirm/${key}`;
		return { key, title, icon: Icon, href };
	});
};

export const AkunListPage = () => {
	const { user } = useSessionContext();
	const { tahun } = useTahun();

	const { data, meta, isLoading, isRefetching, refetch } =
		usePaginationQuery<AkunPerencanaanListItem>({
			endpoint: API_PATH,
			queryKey: QUERY_KEYS.all,
			pathname: PATHNAME,
			params: { ...PARAMS, tahun }
		});

	const maxNumber = (data?.length + meta.startNumber)?.toString()?.length;

	return (
		<>
			{isRefetching && <Loading className='absolute z-20' />}
			<TableActionSection
				isRefetching={isRefetching}
				onRefetch={refetch}
				pathname={PATHNAME}
				tahun={{ clearParams: ['page'], defaultValue: tahun, multiple: false }}
			/>
			<TableSection>
				<TableHeaderSticky>
					<TableRow>
						<TableHead>No.</TableHead>
						<TableHead>Kode Akun</TableHead>
						<TableHead>Nama Akun</TableHead>
						<TableHead className='text-center'>Level</TableHead>
						<TableHead className='text-center'>Input</TableHead>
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
							<TableCell className='text-xs font-bold'>{item.kodeAkun}</TableCell>
							<TableCell className='font-medium'>{item.namaAkun}</TableCell>
							<TableCell className='text-center'>{item.level}</TableCell>
							<TableCell className='text-center'>{item.setInput ? 'Ya' : 'Tidak'}</TableCell>
						</>
					)}
				</TableBodyData>
			</TableSection>
			<TablePaginationSection {...meta} />
		</>
	);
};
