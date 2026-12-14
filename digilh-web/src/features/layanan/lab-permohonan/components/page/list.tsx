'use client';

import {
	EyeIcon,
	FlaskConicalIcon,
	type LucideIcon,
	PenSquareIcon,
	Trash2Icon
} from 'lucide-react';
import { notFound, usePathname, useRouter, useSearchParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { Select } from '@/shared/components/field/select';
import { Loading, PageLoading } from '@/shared/components/ui/loading';
import { Badge } from '@/shared/components/ui/shadcn/badge';
import { Button } from '@/shared/components/ui/shadcn/button';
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
import { formatDate } from '@/shared/utils/date';
import { formatCurrency } from '@/shared/utils/number';
import {
	API_PATH,
	formatNomorPermohonan,
	JENIS_PEMOHON_LABELS,
	JENIS_PEMOHON_OPTIONS,
	type LabPermohonanAction,
	PATHNAME,
	QUERY_KEYS,
	STATUS_VALUES,
	TITLES
} from '../../constants';
import { getPermohonanActions } from '../../service';
import type { LabPermohonanListItem } from '../../types';

const ACTION_ICONS: { key: LabPermohonanAction; Icon: LucideIcon; isConfirm?: boolean }[] = [
	{ key: 'view', Icon: EyeIcon },
	{ key: 'edit', Icon: PenSquareIcon },
	{ key: 'delete', Icon: Trash2Icon, isConfirm: true }
];

const PARAMS = { limit: 10 };

const getActionItems = (props: { userRole?: string | null } & LabPermohonanListItem) => {
	const { id, status, userRole } = props;
	const actions = getPermohonanActions({ userRole, status });

	if (actions.size === 0) return null;
	return ACTION_ICONS.filter(({ key }) => actions.has(key)).map(({ key, Icon, isConfirm }) => {
		const title = TITLES[key] || key;
		let href = `${PATHNAME}/${id}/${key}`;
		if (isConfirm) href = `${PATHNAME}/${id}/confirm/${key}`;
		if (key === 'view') href = `${PATHNAME}/${id}`;
		return { key, title, icon: Icon, href };
	});
};

export const PermohonanListPage = () => {
	const router = useRouter();
	const pathname = usePathname();
	const searchParams = useSearchParams();
	const { user, isPending } = useSessionContext();

	const jenisFilter = searchParams.get('jenis') || undefined;
	const statusFilter = searchParams.get('status') ? Number(searchParams.get('status')) : undefined;

	const actions = getPermohonanActions({ userRole: user?.role });
	const canList = actions.has('list');
	const canCreate = actions.has('create');

	const { data, meta, isLoading, isRefetching, refetch } = usePaginationQuery<LabPermohonanListItem>(
		{
			endpoint: API_PATH,
			pathname: PATHNAME,
			queryKey: QUERY_KEYS.list(),
			params: { ...PARAMS, jenis: jenisFilter, status: statusFilter },
			enabled: !isPending && canList
		}
	);

	if (isPending) return <PageLoading />;
	if (!canList) return notFound();

	const handleFilterChange = (key: string, value: string) => {
		const newParams = new URLSearchParams(searchParams);
		if (value) {
			newParams.set(key, value);
		} else {
			newParams.delete(key);
		}
		newParams.delete('page');
		router.push(`${pathname}?${newParams.toString()}`);
	};

	const maxNumber = ((data?.length ?? 0) + (meta?.startNumber ?? 1) - 1).toString().length;

	return (
		<>
			{isRefetching && <Loading className='absolute z-20' />}
			<TableActionSection
				isRefetching={isRefetching}
				onRefetch={refetch}
				pathname={PATHNAME}
				showCreateButton={canCreate}
				status={{ items: STATUS_VALUES, multiple: false, name: 'status', clearParams: ['page'] }}
			>
				<Select
					aria-label='Filter Jenis Pemohon'
					items={[{ value: '', label: 'Semua Jenis Pemohon' }, ...JENIS_PEMOHON_OPTIONS]}
					onValueChange={(opt) => handleFilterChange('jenis', opt?.value ?? '')}
					triggerClassName='w-56'
					value={jenisFilter || ''}
				/>
			</TableActionSection>

			<TableSection>
				<TableHeaderSticky>
					<TableRow>
						<TableHead>No.</TableHead>
						<TableHead>Nomor & Tanggal</TableHead>
						<TableHead>Pemohon & Kontak</TableHead>
						<TableHead>Jenis Pemohon</TableHead>
						<TableHead>Lokasi Sampel</TableHead>
						<TableHead className='text-right'>Total Retribusi</TableHead>
						<TableHead className='text-center'>Status</TableHead>
						<TableHead className='text-center'>LHU</TableHead>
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
							<TableCell className='font-mono font-medium'>
								<button
									className='text-foreground text-left font-semibold hover:underline'
									onClick={() => router.push(`${PATHNAME}/${item.id}`)}
									type='button'
								>
									{formatNomorPermohonan(item)}
								</button>
								<div className='text-muted-foreground text-[10px]'>
									{item.tanggal ? formatDate(item.tanggal, 'PP') : '-'}
								</div>
							</TableCell>
							<TableCell>
								<div className='text-foreground font-medium'>{item.namaPemohon}</div>
								<div className='text-muted-foreground max-w-48 truncate text-[10px]'>
									{item.kontakPemohon}
								</div>
							</TableCell>
							<TableCell>
								<Badge
									className='text-[10px]'
									variant={item.jenis === 'internal_dinas' ? 'secondary' : 'outline'}
								>
									{JENIS_PEMOHON_LABELS[item.jenis as keyof typeof JENIS_PEMOHON_LABELS] || item.jenis}
								</Badge>
							</TableCell>
							<TableCell>
								<div className='text-xs font-medium'>{item.namaLokasi}</div>
								<div className='text-muted-foreground max-w-56 truncate text-[10px]'>
									{item.alamatLokasi}
								</div>
							</TableCell>
							<TableCell className='text-right font-mono text-xs font-semibold'>
								{formatCurrency(Number(item.totalBiaya || 0))}
							</TableCell>
							<TableCell className='text-center'>
								<StatusBadge status={item.status} />
							</TableCell>
							<TableCell className='text-center'>
								<Button
									onClick={() => router.push(`/layanan/lab/pengujian/create?permohonanId=${item.id}`)}
									size='icon-xs'
									title='Buat LHU Pengujian'
									variant='outline'
								>
									<FlaskConicalIcon className='text-primary size-3.5' />
								</Button>
							</TableCell>
						</>
					)}
				</TableBodyData>
			</TableSection>
			<TablePaginationSection {...meta} />
		</>
	);
};
