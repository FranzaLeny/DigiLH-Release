'use client';

import {
	ArchiveIcon,
	EyeIcon,
	type LucideIcon,
	PenSquareIcon,
	PrinterIcon,
	QrCodeIcon,
	RotateCcwIcon,
	SendIcon,
	TrashIcon
} from 'lucide-react';
import dynamic from 'next/dynamic';
import { useState } from 'react';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { Loading } from '@/shared/components/ui/loading';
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
import {
	API_PATH,
	LAPOR_PATHNAME,
	PATHNAME,
	type PengaduanAction,
	QUERY_KEYS,
	STATUS_PENGADUAN,
	TITLE,
	TITLES
} from '../../constants';
import { getPengaduanActions } from '../../service';
import type { PengaduanListItem } from '../../types';

const ScanDialog = dynamic(() => import('../common/scan-dialog').then((mod) => mod.ScanDialog), {
	ssr: false
});

const ACTION_ICONS: {
	key: PengaduanAction;
	Icon: LucideIcon;
	isConfirm?: boolean;
	hrefFn?: (id: string) => string;
}[] = [
	{ key: 'view', Icon: EyeIcon },
	{ key: 'edit', Icon: PenSquareIcon },
	{ key: 'publish', Icon: SendIcon, isConfirm: true },
	{ key: 'archive', Icon: ArchiveIcon, isConfirm: true },
	{ key: 'delete', Icon: TrashIcon, isConfirm: true },
	{ key: 'restore', Icon: RotateCcwIcon, isConfirm: true },
	{ key: 'print', Icon: PrinterIcon, hrefFn: (id: string) => `${LAPOR_PATHNAME}/${id}` }
];

const PARAMS = { limit: 10 };

const getActionItems = (props: { userRole?: string | null } & PengaduanListItem) => {
	const { status, id, userRole } = props;

	const actions = getPengaduanActions({ status, userRole });
	if (actions.size === 0) return null;

	return ACTION_ICONS.filter(({ key }) => actions.has(key)).map(
		({ key, Icon, isConfirm, hrefFn }) => {
			let href = `${PATHNAME}/${id}/${key}`;
			if (isConfirm) href = `${PATHNAME}/${id}/confirm/${key}`;
			if (hrefFn) href = hrefFn(id);
			const title = TITLES[key]?.replace(TITLE, '')?.trim();
			return { key, title, icon: Icon, href };
		}
	);
};

export const ListPage = () => {
	const { user } = useSessionContext();
	const [showScanDialog, setShowScanDialog] = useState(false);

	const { data, meta, isLoading, isRefetching, refetch } = usePaginationQuery<PengaduanListItem>({
		endpoint: API_PATH,
		queryKey: QUERY_KEYS.list(),
		params: PARAMS,
		pathname: PATHNAME
	});
	const maxNumber = (data?.length + meta.startNumber)?.toString()?.length;

	return (
		<>
			{isRefetching && <Loading className='absolute z-20' />}
			<TableActionSection
				isRefetching={isRefetching}
				onRefetch={refetch}
				pathname={PATHNAME}
				status={{ items: STATUS_PENGADUAN, name: 'status', clearParams: ['page'] }}
			>
				<Button onClick={() => setShowScanDialog(true)} variant='outline'>
					<QrCodeIcon className='mr-2 h-4 w-4' />
					Scan QR
				</Button>
			</TableActionSection>
			<TableSection>
				<TableHeaderSticky>
					<TableRow>
						<TableHead>No.</TableHead>
						<TableHead>Subjek</TableHead>
						<TableHead>Nama Pengadu</TableHead>
						<TableHead>Tgl Masuk</TableHead>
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
							<TableCell>
								<div className='max-w-75 truncate' title={item.dampak}>
									{item.dampak}
								</div>
							</TableCell>
							<TableCell>
								<div className='flex flex-col gap-1'>
									<span className='font-medium'>{item.namaPelapor}</span>
									<span className='text-muted-foreground text-xs'>{item.teleponPelapor}</span>
								</div>
							</TableCell>
							<TableCell>
								<div className='flex flex-col gap-1 text-xs'>
									<span>{item.lokasi}</span>
									<span className='text-muted-foreground'>
										{formatDate(item.tanggalKejadian, 'dd MMM yyyy')}
									</span>
								</div>
							</TableCell>
							<TableCell className='w-fit text-center'>
								<StatusBadge status={item.status} />
							</TableCell>
						</>
					)}
				</TableBodyData>
			</TableSection>
			<TablePaginationSection {...meta} />
			<ScanDialog onOpenChange={setShowScanDialog} open={showScanDialog} />
		</>
	);
};
