'use client';

import {
	CheckCircle2Icon,
	EyeIcon,
	type LucideIcon,
	PenSquareIcon,
	PrinterIcon,
	RotateCcwIcon,
	Trash2Icon
} from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { Loading } from '@/shared/components/ui/loading';
import { Badge } from '@/shared/components/ui/shadcn/badge';
import { Button } from '@/shared/components/ui/shadcn/button';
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
import { STATUS } from '@/shared/constants/status';
import { usePaginationQuery } from '@/shared/hooks/use-pagination-query';
import { formatDate } from '@/shared/utils/date';
import { resolveNomorSuratPreview } from '@/shared/utils/format';
import {
	API_PATH,
	type LabPengujianAction,
	PATHNAME,
	QUERY_KEYS,
	STATUS_PENGUJIAN,
	TITLES
} from '../../constants';
import { getPengujianActions, getStatusMutuFromSkorPij } from '../../service';
import type { LabPengujianListItem } from '../../types';
import { StatusMutuBadge } from '../common/status-mutu-badge';

const ACTION_ICONS: { key: LabPengujianAction; Icon: LucideIcon; isConfirm?: boolean }[] = [
	{ key: 'view', Icon: EyeIcon },
	{ key: 'edit', Icon: PenSquareIcon },
	{ key: 'register-number', Icon: CheckCircle2Icon, isConfirm: true },
	{ key: 'revoke-register-number', Icon: RotateCcwIcon, isConfirm: true },
	{ key: 'delete', Icon: Trash2Icon, isConfirm: true }
];

const PARAMS = { limit: 10 };

const getActionItems = (props: { userRole?: string | null } & LabPengujianListItem) => {
	const { id, status, userRole } = props;
	const actions = getPengujianActions({ status, userRole });

	if (actions.size === 0) return null;
	return ACTION_ICONS.filter(({ key }) => actions.has(key)).map(({ key, Icon, isConfirm }) => {
		const title = TITLES[key] || key;
		let href = `${PATHNAME}/${id}/${key}`;
		if (isConfirm) href = `${PATHNAME}/${id}/confirm/${key}`;
		if (key === 'view') href = `${PATHNAME}/${id}`;
		return { key, title, icon: Icon, href };
	});
};

export const PengujianListPage = () => {
	const router = useRouter();
	const searchParams = useSearchParams();
	const { user, isPending } = useSessionContext();

	const statusFilter = searchParams.get('status') || undefined;
	const actions = getPengujianActions({ userRole: user?.role });
	const canCreate = actions.has('create');

	const { data, meta, isLoading, isRefetching, refetch } = usePaginationQuery<LabPengujianListItem>({
		endpoint: API_PATH,
		pathname: PATHNAME,
		queryKey: QUERY_KEYS.list(),
		params: { ...PARAMS, status: statusFilter ? Number(statusFilter) : undefined },
		enabled: !isPending
	});

	const maxNumber = ((data?.length ?? 0) + (meta?.startNumber ?? 1) - 1).toString().length;

	return (
		<>
			{isRefetching && <Loading className='absolute z-20' />}
			<TableActionSection
				isRefetching={isRefetching}
				onRefetch={refetch}
				showCreateButton={canCreate}
				status={{ items: STATUS_PENGUJIAN }}
			/>

			<TableSection>
				<TableHeaderSticky>
					<TableRow>
						<TableHead>No.</TableHead>
						<TableHead>Nomor LHU</TableHead>
						<TableHead>Lokasi / Titik Sampling</TableHead>
						<TableHead>Tgl Sampling</TableHead>
						<TableHead className='text-center'>Status Mutu (Pij)</TableHead>
						<TableHead className='text-center'>Status Dokumen</TableHead>
						<TableHead className='text-center'>Cetak</TableHead>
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
						const isRegistered = item.status >= STATUS.REGISTERED;
						const computedStatusMutu = getStatusMutuFromSkorPij(item.skorPij);

						const displayNomor =
							item.nomor ??
							(item.nomorUrut
								? resolveNomorSuratPreview({
										template: item.nomorTemplate,
										penomoranTemplate: item.penomoranTemplate,
										tanggal: item.tanggal,
										sifat: 'R',
										klasifikasiKode: item.klasifikasiKode,
										kode: item.penomoranKode,
										kodeSkpd: item.kodeSkpd,
										noUrut: item.nomorUrut
									}) || `LHU #${item.nomorUrut}`
								: 'Draft (Belum Diregister)');

						return (
							<>
								<TableCell className='font-mono font-medium'>
									<button
										className='text-foreground text-left font-semibold hover:underline'
										onClick={() => router.push(`${PATHNAME}/${item.id}`)}
										type='button'
									>
										{displayNomor}
									</button>
									<div className='text-muted-foreground text-[10px]'>
										{item.tanggal ? `Reg: ${formatDate(item.tanggal, 'PP')}` : ''}
									</div>
								</TableCell>
								<TableCell>
									<div className='text-foreground font-medium'>{item.namaLokasi || '-'}</div>
									{item.alamatLokasi && (
										<div className='text-muted-foreground max-w-56 truncate text-[10px]'>
											{item.alamatLokasi}
										</div>
									)}
								</TableCell>
								<TableCell className='text-xs'>
									{item.tanggalSampling ? formatDate(item.tanggalSampling, 'PP') : '-'}
								</TableCell>
								<TableCell className='text-center'>
									<StatusMutuBadge showScore skorPij={item.skorPij} statusMutu={computedStatusMutu} />
								</TableCell>
								<TableCell className='text-center'>
									<Badge
										className={
											isRegistered
												? 'bg-emerald-600 text-[10px] font-medium text-white hover:bg-emerald-700'
												: 'text-[10px] font-medium'
										}
										variant={isRegistered ? 'default' : 'secondary'}
									>
										{isRegistered ? 'Terdaftar' : 'Draft'}
									</Badge>
								</TableCell>
								<TableCell className='text-center'>
									<Button
										onClick={() => router.push(`${PATHNAME}/${item.id}`)}
										size='icon-xs'
										title='Cetak / Pratinjau LHU'
										variant='outline'
									>
										<PrinterIcon className='size-3.5' />
									</Button>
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
