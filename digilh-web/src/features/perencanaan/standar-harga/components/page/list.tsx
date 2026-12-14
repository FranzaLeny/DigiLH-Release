'use client';

import {
	CheckCircleIcon,
	EyeIcon,
	FileEditIcon,
	LockIcon,
	type LucideIcon,
	PenSquareIcon,
	TrashIcon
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
import { useTahun } from '@/shared/hooks/use-tahun';
import { formatCurrency } from '@/shared/utils/number';
import {
	API_PATH,
	PATHNAME,
	QUERY_KEYS,
	type StandarHargaAction,
	TIPE_STANDAR_HARGA,
	TITLES
} from '../../constants';
import { getStandarHargaActions } from '../../service';
import type { StandarHargaListItem } from '../../types';

const ACTION_ICONS: { key: StandarHargaAction; Icon: LucideIcon; isConfirm?: boolean }[] = [
	{ key: 'view', Icon: EyeIcon },
	{ key: 'edit', Icon: PenSquareIcon },
	{ key: 'delete', Icon: TrashIcon, isConfirm: true },
	{ key: 'lock', Icon: LockIcon, isConfirm: true },
	{ key: 'activate', Icon: CheckCircleIcon, isConfirm: true },
	{ key: 'draft', Icon: FileEditIcon, isConfirm: true }
];

const PARAMS = { limit: 10, sort: 'kodeStandarHarga' };

const getActionItems = (props: { userRole?: string | null } & StandarHargaListItem) => {
	const { id, status, userRole } = props;
	const actions = getStandarHargaActions({ userRole, status });

	if (actions.size === 0) return null;
	return ACTION_ICONS.filter(({ key }) => actions.has(key)).map(({ key, Icon, isConfirm }) => {
		const title = TITLES[key] || key;
		let href = `${PATHNAME}/${id}/${key}`;
		if (isConfirm) href = `${PATHNAME}/${id}/confirm/${key}`;
		return { key, title, icon: Icon, href };
	});
};

export const StandarHargaListPage = () => {
	const { user } = useSessionContext();
	const { tahun } = useTahun();

	const { data, meta, isLoading, isRefetching, refetch } = usePaginationQuery<StandarHargaListItem>({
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
						<TableHead>Standar Harga</TableHead>
						<TableHead>Spesifikasi</TableHead>
						<TableHead className='text-right'>Harga</TableHead>
						<TableHead className='text-left'>Satuan</TableHead>
						<TableHead className='text-center'>TKDN</TableHead>
						<TableHead className='text-left'>Kelompok</TableHead>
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
							<TableCell>{item.namaStandarHarga}</TableCell>
							<TableCell>{item.spek}</TableCell>
							<TableCell className='text-right'>{formatCurrency(item.harga)}</TableCell>
							<TableCell>{item.satuan}</TableCell>

							<TableCell className='text-right'>{item.nilaiTkdn}%</TableCell>
							<TableCell>{TIPE_STANDAR_HARGA[item.kelompok - 1]}</TableCell>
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
