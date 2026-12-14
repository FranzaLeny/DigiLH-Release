'use client';

import {
	ArchiveIcon,
	CalendarClockIcon,
	CheckCircleIcon,
	CopyIcon,
	EyeIcon,
	FileEditIcon,
	LockIcon,
	type LucideIcon,
	PenSquareIcon,
	TrashIcon,
	XCircleIcon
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
import {
	API_PATH,
	PATHNAME,
	QUERY_KEYS,
	type RkaJadwalAction,
	STATUS_RKA_JADWAL,
	TITLES
} from '../../constants';
import { getRkaJadwalActions } from '../../service';
import type { RkaJadwalListItem } from '../../types';

const ACTION_ICONS: { key: RkaJadwalAction; Icon: LucideIcon; isConfirm?: boolean }[] = [
	{ key: 'view', Icon: EyeIcon },
	{ key: 'edit', Icon: PenSquareIcon },
	{ key: 'copy', Icon: CopyIcon },
	{ key: 'extend', Icon: CalendarClockIcon },
	{ key: 'delete', Icon: TrashIcon, isConfirm: true },
	{ key: 'lock', Icon: LockIcon, isConfirm: true },
	{ key: 'activate', Icon: CheckCircleIcon, isConfirm: true },
	{ key: 'deactivate', Icon: XCircleIcon, isConfirm: true },
	{ key: 'draft', Icon: FileEditIcon, isConfirm: true },
	{ key: 'archive', Icon: ArchiveIcon, isConfirm: true }
];

const PARAMS = { limit: 10 };

const getActionItems = (props: { userRole?: string | null } & RkaJadwalListItem) => {
	const { id, status, userRole, waktuSelesai } = props;
	const actions = getRkaJadwalActions({ userRole, status });

	const isCompleted = new Date(waktuSelesai) < new Date();
	if (!isCompleted) {
		actions.delete('extend');
	}

	if (actions.size === 0) return null;
	return ACTION_ICONS.filter(({ key }) => actions.has(key)).map(({ key, Icon, isConfirm }) => {
		const title = TITLES[key] || key;
		let href = `${PATHNAME}/${id}/${key}`;
		if (key === 'copy') href = `${PATHNAME}/create?copyFrom=${id}`;
		if (isConfirm) href = `${PATHNAME}/${id}/confirm/${key}`;
		return { key, title, icon: Icon, href };
	});
};

export const RkaJadwalListPage = () => {
	const { user } = useSessionContext();

	const { data, meta, isLoading, isRefetching, refetch } = usePaginationQuery<RkaJadwalListItem>({
		endpoint: API_PATH,
		queryKey: QUERY_KEYS.all,
		pathname: PATHNAME,
		params: { ...PARAMS }
	});

	const maxNumber = (data?.length + meta.startNumber)?.toString()?.length;

	return (
		<>
			{isRefetching && <Loading className='absolute z-20' />}
			<TableActionSection
				isRefetching={isRefetching}
				onRefetch={refetch}
				pathname={PATHNAME}
				status={{ items: STATUS_RKA_JADWAL, name: 'status', clearParams: ['page'], multiple: false }}
				tahun={{ name: 'tahun', clearParams: ['page'], multiple: false }}
			/>
			<TableSection>
				<TableHeaderSticky>
					<TableRow>
						<TableHead>No.</TableHead>
						<TableHead>Nama Sub Tahap</TableHead>
						<TableHead>Induk Tahapan</TableHead>
						<TableHead className='text-center'>Tahun</TableHead>
						<TableHead className='text-center'>Tipe</TableHead>
						<TableHead>Waktu Mulai</TableHead>
						<TableHead>Waktu Selesai</TableHead>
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
							<TableCell className='font-medium'>{item.namaSubTahap}</TableCell>
							<TableCell>{item.namaTahap || item.sipdJadwalPenatausahaan}</TableCell>
							<TableCell className='text-center'>{item.tahun}</TableCell>
							<TableCell className='text-center'>{item.isPerubahan ? 'Perubahan' : 'Murni'}</TableCell>
							<TableCell className='text-xs'>
								{new Date(item.waktuMulai).toLocaleString('id-ID')}
							</TableCell>
							<TableCell className='text-xs'>
								{new Date(item.waktuSelesai).toLocaleString('id-ID')}
							</TableCell>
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
