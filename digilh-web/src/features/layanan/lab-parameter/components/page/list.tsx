'use client';

import {
	CheckCircleIcon,
	EyeIcon,
	ListPlus,
	type LucideIcon,
	PenSquareIcon,
	ShieldCheckIcon,
	TrashIcon,
	UserMinusIcon
} from 'lucide-react';
import { notFound } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { Link } from '@/shared/components/ui/link';
import { Loading, PageLoading } from '@/shared/components/ui/loading';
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
	API_PATH,
	KELOMPOK_PARAMETER_LABELS,
	type LabParameterAction,
	PATHNAME,
	QUERY_KEYS,
	STATUS_LAB_PARAMETER,
	TITLES
} from '../../constants';
import { getLabParameterActions } from '../../service';
import type { LabParameterListItem } from '../../types';

const ACTION_ICONS: { key: LabParameterAction; Icon: LucideIcon; isConfirm?: boolean }[] = [
	{ key: 'view', Icon: EyeIcon },
	{ key: 'edit', Icon: PenSquareIcon },
	{ key: 'activate', Icon: CheckCircleIcon, isConfirm: true },
	{ key: 'deactivate', Icon: UserMinusIcon, isConfirm: true },
	{ key: 'delete', Icon: TrashIcon, isConfirm: true },
	{ key: 'metode', Icon: ListPlus },
	{ key: 'bakuMutu', Icon: ShieldCheckIcon }
];

const PARAMS = { limit: 10 };

const getActionItems = (props: { userRole?: string | null } & LabParameterListItem) => {
	const { id, status, userRole } = props;
	const actions = getLabParameterActions({ userRole, status });

	if (actions.size === 0) return null;
	return ACTION_ICONS.filter(({ key }) => actions.has(key)).map(({ key, Icon, isConfirm }) => {
		const title = TITLES[key] || key;
		const segment = key === 'bakuMutu' ? 'baku-mutu' : key;
		let href = `${PATHNAME}/${id}/${segment}`;
		if (isConfirm) href = `${PATHNAME}/${id}/confirm/${key}`;
		return { key, title, icon: Icon, href };
	});
};

export const LabParameterListPage = () => {
	const { user, isPending } = useSessionContext();
	const { data, meta, isLoading, isRefetching, refetch } = usePaginationQuery<LabParameterListItem>({
		endpoint: API_PATH,
		queryKey: QUERY_KEYS.list(),
		pathname: PATHNAME,
		params: PARAMS
	});

	if (isPending) return <PageLoading />;

	const actions = getLabParameterActions({ userRole: user?.role });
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
				status={{ items: STATUS_LAB_PARAMETER, multiple: false, name: 'status', clearParams: ['page'] }}
			/>
			<TableSection>
				<TableHeaderSticky>
					<TableRow>
						<TableHead>No.</TableHead>
						<TableHead>Nama Parameter</TableHead>
						<TableHead>Kelompok</TableHead>
						<TableHead>Satuan</TableHead>
						<TableHead className='text-center'>Urutan</TableHead>
						<TableHead className='text-center'>Metode Analisis</TableHead>
						<TableHead className='text-center'>Baku Mutu</TableHead>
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
					{(item) => {
						const metodeCount = item.metode?.length ?? 0;
						const bakuMutuCount = item.bakuMutu?.length ?? 0;
						return (
							<>
								<TableCell>
									<span className='font-medium'>{item.namaParameter}</span>
								</TableCell>
								<TableCell>
									<Badge variant='outline'>
										{(KELOMPOK_PARAMETER_LABELS as Record<string, string>)[item.kelompok] ?? item.kelompok}
									</Badge>
								</TableCell>
								<TableCell>{item.satuan}</TableCell>
								<TableCell className='text-center font-mono'>{item.urutan}</TableCell>
								<TableCell className='text-center'>
									<Link href={`${PATHNAME}/${item.id}/metode`}>
										<Badge
											className='hover:bg-secondary/80 cursor-pointer transition-colors'
											variant='secondary'
										>
											{metodeCount} Metode
										</Badge>
									</Link>
								</TableCell>
								<TableCell className='text-center'>
									<Link href={`${PATHNAME}/${item.id}/baku-mutu`}>
										<Badge
											className='hover:bg-secondary/80 cursor-pointer transition-colors'
											variant='secondary'
										>
											{bakuMutuCount} Baku Mutu
										</Badge>
									</Link>
								</TableCell>
								<TableCell className='text-center'>
									<StatusBadge status={item.status} />
								</TableCell>
							</>
						);
					}}
				</TableBodyData>
			</TableSection>
			<TablePaginationSection {...meta} />
		</>
	);
};
