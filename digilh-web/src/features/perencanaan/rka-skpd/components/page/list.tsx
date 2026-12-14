'use client';

import {
	EditIcon,
	EyeIcon,
	LockIcon,
	type LucideIcon,
	UnlockIcon,
	UserCheckIcon
} from 'lucide-react';

import { RkaJadwalSearchParam } from '@/features/perencanaan/rka-jadwal/components/common/field-rka-jadwal';
import { useRkaSearchParams } from '@/features/perencanaan/rka-jadwal/hooks';
import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { Loading } from '@/shared/components/ui/loading';
import {
	TableActionSection,
	TableBodyData,
	TableCell,
	TableHead,
	TableHeaderSticky,
	type TableMenuItem,
	TablePaginationSection,
	TableRow,
	TableSection
} from '@/shared/components/ui/table-data';
import { usePaginationQuery } from '@/shared/hooks/use-pagination-query';
import { getYear } from '@/shared/utils/date';
import { formatCurrency } from '@/shared/utils/number';
import { API_PATH, PATHNAME, QUERY_KEYS, type RkaSkpdAction, TITLES } from '../../constants';
import { getRkaSkpdActions } from '../../service';
import type { RkaSkpdListItem } from '../../types';

const ACTION_ICONS: { key: RkaSkpdAction; Icon: LucideIcon }[] = [
	{ key: 'view', Icon: EyeIcon },
	{ key: 'edit', Icon: EditIcon },
	{ key: 'assign-tapd', Icon: UserCheckIcon }
];

const getActionItems = (
	item: RkaSkpdListItem & { userRole?: string | null }
): TableMenuItem[] | null => {
	const actions = getRkaSkpdActions({ userRole: item.userRole });
	if (actions.size === 0) return null;

	return ACTION_ICONS.filter(({ key }) => actions.has(key)).map(({ key, Icon }) => {
		const title = TITLES[key] || key;
		let href = `${PATHNAME}/${item.id}`;
		if (key === 'edit') href = `${PATHNAME}/${item.id}/edit`;
		if (key === 'assign-tapd') href = `${PATHNAME}/${item.id}/tapd`;
		return { key, title, icon: Icon, href };
	});
};

const PARAMS = { limit: 10 };

export const RkaSkpdListPage = () => {
	const { user } = useSessionContext();

	const { tahun } = useRkaSearchParams();

	const { data, meta, isLoading, isRefetching, refetch } = usePaginationQuery<RkaSkpdListItem>({
		endpoint: API_PATH,
		queryKey: QUERY_KEYS.all,
		pathname: PATHNAME,
		params: { ...PARAMS },
		conflicts: [['jadwalId', 'tahun']]
	});

	const maxNumber = (data?.length + meta?.startNumber)?.toString()?.length || 1;

	return (
		<>
			{isRefetching && <Loading className='absolute z-20' />}

			<TableActionSection
				isRefetching={isRefetching}
				onRefetch={refetch}
				pathname={PATHNAME}
				tahun={{ clearParams: ['page'] }}
			>
				<RkaJadwalSearchParam
					clearParams={['page']}
					params={{ tahun: tahun || getYear() }}
					searchInPopup={true}
					searchParamsKeys={['tahun']}
				/>
			</TableActionSection>

			<TableSection>
				<TableHeaderSticky>
					<TableRow>
						<TableHead>No.</TableHead>
						<TableHead>Kode SKPD</TableHead>
						<TableHead>Nama SKPD</TableHead>
						<TableHead className='text-right'>Pagu Validasi</TableHead>
						<TableHead className='text-right'>Batasan Pagu</TableHead>
						<TableHead className='text-center'>Sub Kegiatan</TableHead>
						<TableHead className='text-center'>Status Kunci</TableHead>
						<TableHead className='text-center'>#</TableHead>
					</TableRow>
				</TableHeaderSticky>
				<TableBodyData
					data={data || []}
					getMenu={getActionItems}
					isLoading={isLoading}
					maxNumber={maxNumber}
					menuArgs={{ userRole: user?.role }}
					skeletonRows={meta.limit}
					startNumber={meta?.startNumber || 1}
				>
					{(item) => {
						const isLocked = item.subGiatTerbuka === 0 && item.subGiatRinciTerbuka === 0;
						return (
							<>
								<TableCell className='font-medium'>{item.kodeSkpd}</TableCell>
								<TableCell>{item.namaSkpd}</TableCell>
								<TableCell className='text-right font-semibold'>{formatCurrency(item.pagu)}</TableCell>
								<TableCell className='text-right font-semibold'>
									{formatCurrency(item.batasanPagu)}
								</TableCell>
								<TableCell className='text-center'>{item.jumlahSubGiat}</TableCell>
								<TableCell className='text-center'>
									<div className='flex items-center justify-center gap-1.5'>
										{isLocked ? (
											<span className='bg-destructive/15 text-destructive inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium'>
												<LockIcon className='h-3 w-3' />
												Terkunci
											</span>
										) : (
											<span className='inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-medium text-emerald-600'>
												<UnlockIcon className='h-3 w-3' />
												{item.subGiatTerbuka} Terbuka
											</span>
										)}
									</div>
								</TableCell>
							</>
						);
					}}
				</TableBodyData>
			</TableSection>
			<TablePaginationSection {...(meta || {})} />
		</>
	);
};
