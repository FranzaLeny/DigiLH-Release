'use client';

import { CheckSquareIcon, EyeIcon, type LucideIcon, RotateCcwIcon, TrashIcon } from 'lucide-react';
import { notFound, usePathname, useRouter, useSearchParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { SkpdSearchParam } from '@/features/umum/skpd/components/common/field-skpd';
import { DateButtonSelect } from '@/shared/components/field/date';
import { Loading, PageLoading } from '@/shared/components/ui/loading';
import { Badge } from '@/shared/components/ui/shadcn/badge';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger
} from '@/shared/components/ui/shadcn/select';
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
import { formatDate, formatLongDateTime } from '@/shared/utils/date';
import { snakeToTileCase } from '@/shared/utils/text';
import {
	API_LOGS_PATH,
	type PresensiLogAction,
	QUERY_KEYS,
	STATUS_LOG_PRESENSI,
	TITLES
} from '../../constants';
import { getPresensiLogActions } from '../../service';
import type { PresensiLog } from '../../types';

const SearchParamSelect = ({
	name,
	label,
	items
}: {
	name: string;
	label: string;
	items: { value: string; label: string }[];
}) => {
	const searchParams = useSearchParams();
	const router = useRouter();
	const pathname = usePathname();
	const value = searchParams.get(name) || '';

	const handleChange = (val: string | null) => {
		const newParams = new URLSearchParams(searchParams);
		if (val) {
			newParams.set(name, val);
		} else {
			newParams.delete(name);
		}
		newParams.delete('page');
		router.replace(`${pathname}?${newParams.toString()}`);
	};

	return (
		<div className='flex max-w-40 items-center gap-1.5'>
			<Select items={items} onValueChange={handleChange} value={value || ''}>
				<SelectTrigger>{label}</SelectTrigger>
				<SelectContent>
					{items.map((item) => (
						<SelectItem key={item.value} value={item.value}>
							{item.label}
						</SelectItem>
					))}
				</SelectContent>
			</Select>
		</div>
	);
};

const ACTION_ICONS: { key: PresensiLogAction; Icon: LucideIcon; isConfirm?: boolean }[] = [
	{ key: 'verify', Icon: CheckSquareIcon },
	{ key: 'detail', Icon: EyeIcon },
	{ key: 'delete', Icon: TrashIcon, isConfirm: true },
	{ key: 'revokeVerification', Icon: RotateCcwIcon, isConfirm: true }
];

const getActionItems = (props: { userRole?: string | null } & PresensiLog) => {
	const { status, id, userRole } = props;
	const actions = getPresensiLogActions({ userRole, status });

	if (actions.size === 0) return null;
	const listTitle = TITLES.logs;

	return ACTION_ICONS.filter(({ key }) => actions.has(key)).map(({ key, Icon, isConfirm }) => {
		const title =
			TITLES[key as Exclude<PresensiLogAction, 'list'>]?.replace(listTitle, '')?.trim() || key;
		let href = `/umum/presensi/log/${id}/${key === 'detail' ? 'view' : key}`;
		if (isConfirm) href = `/umum/presensi/log/${id}/confirm/${key}`;
		return { key, title, icon: Icon, href };
	});
};

export const PresensiLogListPage = () => {
	const { user, pegawai, isPending, isAdmin } = useSessionContext();
	const searchParams = useSearchParams();
	const router = useRouter();
	const pathname = usePathname();

	const todayStr = new Date().toLocaleDateString('sv-SE');
	const tanggal = searchParams.get('tanggal') || todayStr;

	const dateValue: Date | undefined = new Date(tanggal);

	const handleDateChange = (date?: Date) => {
		const newParams = new URLSearchParams(searchParams);
		newParams.delete('tanggal');
		if (date) {
			newParams.set('tanggal', date.toLocaleDateString('sv-SE'));
		}
		router.replace(`${pathname}?${newParams.toString()}`);
	};

	// const { data, isRefetching, refetch } = useGetPresensiLogs({ ...queryParams });
	const { data, meta, isLoading, isRefetching, refetch } = usePaginationQuery<PresensiLog>({
		endpoint: API_LOGS_PATH,
		queryKey: [...QUERY_KEYS.logs()],
		pathname: API_LOGS_PATH,
		enabled: !!tanggal && !isPending,
		params: { tanggal: todayStr, skpdId: pegawai?.skpdId }
	});

	const actions = getPresensiLogActions({ userRole: user?.role });
	const hasAccess = actions.has('list');

	// Filter lintas SKPD hanya diizinkan untuk super-admin global (admin)
	const canFilterAllSkpd = isAdmin;

	if (isPending) return <PageLoading />;
	if (!hasAccess) return notFound();

	const getVerificationBadge = (status: string | number, keterangan?: string | null) => {
		const statusStr = String(status);
		switch (statusStr) {
			case '11':
			case 'APPROVED':
				return (
					<Badge
						className='border-emerald-200 bg-emerald-100 text-[10px] font-semibold text-emerald-700'
						variant='outline'
					>
						{keterangan ? 'Disetujui' : 'Otomatis'}
					</Badge>
				);
			case '2':
			case 'PENDING':
				return (
					<Badge
						className='border-amber-200 bg-amber-100 text-[10px] font-semibold text-amber-700'
						variant='outline'
					>
						Menunggu Verifikasi
					</Badge>
				);
			case '1':
			case 'REJECTED':
				return (
					<Badge
						className='border-rose-200 bg-rose-100 text-[10px] font-semibold text-rose-700'
						variant='outline'
					>
						Ditolak
					</Badge>
				);
			default:
				return (
					<Badge className='text-[10px]' variant='outline'>
						{statusStr}
					</Badge>
				);
		}
	};

	return (
		<>
			{isRefetching && <Loading className='absolute z-20' />}

			<TableActionSection
				isRefetching={isRefetching}
				onRefetch={refetch}
				pathname={pathname}
				search={false}
				showCreateButton={false}
				status={{ items: STATUS_LOG_PRESENSI }}
			>
				{canFilterAllSkpd && (
					<SkpdSearchParam clearParams={['page']} name='skpdId' params={{ usedBy: 'presensi' }} />
				)}

				{/* Date Range Picker Filter */}
				<DateButtonSelect
					className='max-w-48'
					label='Tanggal'
					onSelect={handleDateChange}
					value={dateValue}
					variant='outline'
				/>

				<SearchParamSelect
					items={[
						{ value: 'masuk', label: 'Masuk' },
						{ value: 'pulang', label: 'Pulang' },
						{ value: 'mulai-istirahat', label: 'Mulai Istirahat' },
						{ value: 'selesai-istirahat', label: 'Selesai Istirahat' }
					]}
					label='Jenis Presensi'
					name='tipe'
				/>
			</TableActionSection>

			<TableSection>
				<TableHeaderSticky>
					<TableRow>
						<TableHead className='w-12'>No.</TableHead>
						<TableHead>Tanggal</TableHead>
						<TableHead>Pegawai (NIP)</TableHead>
						<TableHead>SKPD</TableHead>
						<TableHead>Waktu</TableHead>
						<TableHead>Jenis</TableHead>
						<TableHead className='text-center'>Status</TableHead>
						<TableHead className='w-24 text-center'>#</TableHead>
					</TableRow>
				</TableHeaderSticky>
				<TableBodyData
					data={data || []}
					emptyText='Tidak ada data log presensi'
					getMenu={getActionItems}
					isLoading={isLoading}
					menuArgs={{ userRole: user?.role }}
					skeletonRows={meta.limit}
					totalColumns={8}
				>
					{(item) => (
						<>
							<TableCell className='text-xs font-medium whitespace-nowrap'>
								{item.tanggal ? formatDate(new Date(item.tanggal), 'd MMM yyyy') : '-'}
							</TableCell>
							<TableCell className='text-xs'>
								<div className='flex flex-col'>
									<span className='text-foreground font-semibold'>{item.pegawai?.nama || '-'}</span>
									<span className='text-muted-foreground text-[10px]'>{item.pegawai?.nip || '-'}</span>
								</div>
							</TableCell>
							<TableCell className='max-w-52 truncate text-xs' title={item.pegawai?.namaSkpd}>
								{item.pegawai?.namaSkpd || '-'}
							</TableCell>
							<TableCell className='text-xs'>
								<div className='flex items-center gap-1'>
									<span>{formatLongDateTime(item.waktu)}</span>
									{!!item.keterangan && (
										<div className='size-3 scale-90 rounded-full border-none bg-red-500 px-1 py-0 text-[8px] hover:bg-red-600' />
									)}
								</div>
							</TableCell>
							<TableCell className='text-center text-xs'>{snakeToTileCase(item.tipe)}</TableCell>
							<TableCell className='text-center text-xs'>
								{getVerificationBadge(item.status, item.keterangan)}
							</TableCell>
						</>
					)}
				</TableBodyData>
			</TableSection>
			<TablePaginationSection {...meta} />
		</>
	);
};
