'use client';

import { EyeIcon, HashIcon, type LucideIcon, PenSquareIcon, TrashIcon, XIcon } from 'lucide-react';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { PenomoranSearchParam } from '@/features/umum/penomoran/components/common/field-penomoran';
import { PelaksanaList } from '@/features/umum/perjalanan-dinas/components/common/pelaksana-list';
import { SkpdSearchParam } from '@/features/umum/skpd/components/common/field-skpd';
import { useGetSkpdDetail } from '@/features/umum/skpd/hooks';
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
import { formatLongDate } from '@/shared/utils/date';
import { resolveNomorSuratPreview } from '@/shared/utils/format';
import {
	API_PATH,
	type NotaDinasPdAction,
	PATHNAME,
	QUERY_KEYS,
	STATUS_NOTA_DINAS_PD,
	TITLES
} from '../../constants';
import { getNotaDinasPdActions } from '../../service';
import type { NotaDinasPdListItem } from '../../types';

const ACTION_ICONS: { key: NotaDinasPdAction; Icon: LucideIcon; isConfirm?: boolean }[] = [
	{ key: 'view', Icon: EyeIcon },
	{ key: 'edit', Icon: PenSquareIcon },
	{ key: 'register-number', Icon: HashIcon, isConfirm: true },
	{ key: 'revoke-register-number', Icon: XIcon, isConfirm: true },
	{ key: 'delete', Icon: TrashIcon, isConfirm: true }
];

const PARAMS = { limit: 10 };

const getActionItems = (
	props: { userRole?: string | null; userId?: string | null } & NotaDinasPdListItem
) => {
	const { status, id, userRole, userId, createdBy } = props;
	const actions = getNotaDinasPdActions({ status, userRole, userId, createdBy });

	if (actions.size === 0) return null;
	return ACTION_ICONS.filter(({ key }) => actions.has(key)).map(({ key, Icon, isConfirm }) => ({
		key,
		title: TITLES[key],
		icon: Icon,
		href: isConfirm ? `${PATHNAME}/${id}/confirm/${key}` : `${PATHNAME}/${id}/${key}`
	}));
};

export const NotaDinasPdListPage = () => {
	const { user, pegawai } = useSessionContext();
	const { tahun } = useTahun();
	const { data: skpdDefault } = useGetSkpdDetail('default', { enabled: !pegawai?.skpdId });
	const skpdId = pegawai?.skpdId || skpdDefault?.id || '';
	const hasUser = Boolean(user);
	const hasSkpd = Boolean(skpdId);

	const { data, meta, isLoading, isRefetching, refetch } = usePaginationQuery<NotaDinasPdListItem>({
		endpoint: API_PATH,
		queryKey: QUERY_KEYS.list(),
		pathname: PATHNAME,
		params: { ...PARAMS, skpdId: skpdId || undefined, tahun }
	});
	const maxNumber = (data?.length + meta.startNumber)?.toString()?.length;

	return (
		<>
			{isRefetching && <Loading className='absolute z-20' />}
			<TableActionSection
				isFetching={isRefetching}
				onRefetch={refetch}
				pathname={PATHNAME}
				showCreateButton={true}
				status={{ items: STATUS_NOTA_DINAS_PD, name: 'status', clearParams: ['page'] }}
				tahun={{ clearParams: ['page'], defaultValue: tahun, multiple: false }}
			>
				<SkpdSearchParam defaultValue={skpdId} multiple={false} />
				<PenomoranSearchParam
					params={{ skpdId: skpdId || undefined, tahun, kategori: 'SURAT-KELUAR' }}
				/>
			</TableActionSection>
			<TableSection>
				<TableHeaderSticky>
					<TableRow>
						<TableHead>No.</TableHead>
						<TableHead>Tanggal</TableHead>
						<TableHead>Nomor Surat</TableHead>
						<TableHead>Perihal</TableHead>
						<TableHead>Pelaksana</TableHead>
						<TableHead>Tujuan</TableHead>
						<TableHead className='text-center'>Status</TableHead>
						<TableHead className='text-center'>#</TableHead>
					</TableRow>
				</TableHeaderSticky>
				<TableBodyData
					data={data}
					emptyText={
						!hasUser
							? 'Silahkan login untuk melihat data'
							: !hasSkpd
								? 'Silahkan pilih skpd untuk melihat data'
								: 'Tidak ada data'
					}
					getMenu={getActionItems}
					isLoading={isLoading}
					maxNumber={maxNumber}
					menuArgs={{ userRole: user?.role, userId: user?.id }}
					skeletonRows={meta.limit}
					startNumber={meta.startNumber}
				>
					{(item) => (
						<>
							<TableCell className='font-medium whitespace-nowrap'>
								{item.tanggal ? formatLongDate(item.tanggal) : '-'}
							</TableCell>
							<TableCell className='font-medium'>
								{resolveNomorSuratPreview({
									template: item.noTemplate,
									penomoranTemplate: item.penomoranTemplate,
									tanggal: item.tanggal,
									sifat: 'B',
									klasifikasiKode: item.klasifikasiKode,
									kode: item.penomoranKode,
									kodeSkpd: item.kodeSkpd,
									noUrut: item.noUrut,
									noPlaceholder: 'XXX'
								}) || (item.noUrut ? `#${item.noUrut}` : 'Draft')}
							</TableCell>
							<TableCell className='font-medium'>{item.perihal}</TableCell>
							<TableCell>
								<PelaksanaList items={item.namaPelaksana ?? []} />
							</TableCell>
							<TableCell>{item.tempatTujuan || '-'}</TableCell>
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
