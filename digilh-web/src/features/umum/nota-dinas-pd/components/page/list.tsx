'use client';

import {
	CopyIcon,
	EyeIcon,
	FilePlus2Icon,
	HashIcon,
	type LucideIcon,
	PenSquareIcon,
	TrashIcon,
	XIcon
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { PelaksanaList } from '@/features/umum/perjalanan-dinas/components/common/pelaksana-list';
import { PATHNAME as PERJALANAN_DINAS_PATHNAME } from '@/features/umum/perjalanan-dinas/constants';
import { getPerjalananDinasActions } from '@/features/umum/perjalanan-dinas/service';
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
import { PilihModeGenerateDialog } from '../common/pilih-mode-generate-dialog';

const ACTION_ICONS: { key: NotaDinasPdAction; Icon: LucideIcon; isConfirm?: boolean }[] = [
	{ key: 'view', Icon: EyeIcon },
	{ key: 'edit', Icon: PenSquareIcon },
	{ key: 'copy', Icon: CopyIcon },
	{ key: 'register-number', Icon: HashIcon, isConfirm: true },
	{ key: 'revoke-register-number', Icon: XIcon, isConfirm: true },
	{ key: 'delete', Icon: TrashIcon, isConfirm: true }
];

const PARAMS = { limit: 10 };

const getActionItems = (
	props: {
		userRole?: string | null;
		userId?: string | null;
		canCreatePerjalananDinas?: boolean;
		onCreatePerjalananDinas?: (id: string) => void;
	} & NotaDinasPdListItem
) => {
	const {
		status,
		id,
		userRole,
		userId,
		createdBy,
		perjalananDinasId,
		canCreatePerjalananDinas,
		onCreatePerjalananDinas
	} = props;
	const actions = getNotaDinasPdActions({ status, userRole, userId, createdBy });

	const items: Array<{
		key: string;
		title: string;
		icon: LucideIcon;
		href?: string;
		onClick?: () => void;
	}> = ACTION_ICONS.filter(({ key }) => actions.has(key)).map(({ key, Icon, isConfirm }) => ({
		key,
		title: TITLES[key],
		icon: Icon,
		href: isConfirm ? `${PATHNAME}/${id}/confirm/${key}` : `${PATHNAME}/${id}/${key}`
	}));

	if (!perjalananDinasId && canCreatePerjalananDinas && onCreatePerjalananDinas) {
		items.push({
			key: 'create-perjalanan-dinas',
			title: 'Buat Perjalanan Dinas',
			icon: FilePlus2Icon,
			onClick: () => onCreatePerjalananDinas(id)
		});
	}

	if (items.length === 0) return null;
	return items;
};

export const NotaDinasPdListPage = () => {
	const router = useRouter();
	const { user, pegawai } = useSessionContext();
	const [selectedNotaId, setSelectedNotaId] = useState<string | null>(null);
	const canCreatePerjalananDinas = getPerjalananDinasActions({ userRole: user?.role }).has('create');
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
				<SkpdSearchParam defaultValue={skpdId} multiple={false} params={{ usedBy: 'nota-dinas-pd' }} />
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
					menuArgs={{
						userRole: user?.role,
						userId: user?.id,
						canCreatePerjalananDinas,
						onCreatePerjalananDinas: (id: string) => setSelectedNotaId(id)
					}}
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
			<PilihModeGenerateDialog
				description='Pilih apakah isian Perjalanan Dinas akan disusun menggunakan AI atau diisi langsung dari data Nota Dinas PD.'
				onOpenChange={(open) => {
					if (!open) setSelectedNotaId(null);
				}}
				onSelect={(gunakanAi) => {
					if (!selectedNotaId) return;
					const targetId = selectedNotaId;
					setSelectedNotaId(null);
					router.push(
						`${PERJALANAN_DINAS_PATHNAME}/create?notaDinasPdId=${targetId}&ai=${gunakanAi}` as never
					);
				}}
				open={Boolean(selectedNotaId)}
				title='Buat Perjalanan Dinas'
			/>
		</>
	);
};
