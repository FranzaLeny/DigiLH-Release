'use client';

import {
	BanIcon,
	BookOpenIcon,
	ChartBarIcon,
	CircleXIcon,
	CopyIcon,
	EyeIcon,
	FilePlus2Icon,
	type LucideIcon,
	PenSquareIcon,
	RotateCcwIcon,
	SendIcon,
	SparklesIcon,
	TrashIcon
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { PATHNAME as AGENDA_PATHNAME } from '@/features/umum/agenda/constants';
import { PilihModeGenerateDialog } from '@/features/umum/nota-dinas-pd/components/common/pilih-mode-generate-dialog';
import { PATHNAME as NOTA_DINAS_PATHNAME } from '@/features/umum/nota-dinas-pd/constants';
import { getNotaDinasPdActions } from '@/features/umum/nota-dinas-pd/service';
import { Link } from '@/shared/components/ui/link';
import { Loading } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import {
	TableActionSection,
	TableBodyData,
	TableCell,
	TableHead,
	TableHeaderSticky,
	TableHeadSort,
	TablePaginationSection,
	TableRow,
	TableSection
} from '@/shared/components/ui/table-data';
import { usePaginationQuery } from '@/shared/hooks/use-pagination-query';
import { getYear } from '@/shared/utils/date';
import {
	API_PATH,
	PATHNAME,
	type PerjalananDinasAction,
	QUERY_KEYS,
	REKAP_PATHNAME,
	STATUS_PERJALANAN_DINAS,
	TITLES
} from '../../constants';
import { getPerjalananDinasActions } from '../../service';
import type { PerjalananDinasListItem } from '../../types';
import { PelaksanaList } from '../common/pelaksana-list';
import { TanggalList } from '../common/tanggal-list';

const ACTION_ICONS: { key: PerjalananDinasAction; Icon: LucideIcon; isConfirm?: boolean }[] = [
	{ key: 'view', Icon: EyeIcon },
	{ key: 'edit', Icon: PenSquareIcon },
	{ key: 'copy', Icon: CopyIcon },
	{ key: 'laporan', Icon: SparklesIcon },
	{ key: 'delete', Icon: TrashIcon, isConfirm: true },
	{ key: 'pending', Icon: SendIcon, isConfirm: true },
	{ key: 'cancel', Icon: RotateCcwIcon, isConfirm: true },
	{ key: 'reject', Icon: BanIcon, isConfirm: true },
	{ key: 'register', Icon: PenSquareIcon, isConfirm: true },
	{ key: 'unregister', Icon: CircleXIcon, isConfirm: true }
];

const PARAMS = { limit: 10, tahun: getYear() };

const getActionItems = (
	props: {
		userRole?: string | null;
		userId?: string | null;
		canCreateNotaDinas?: boolean;
		onCreateNotaDinas?: (id: string) => void;
	} & PerjalananDinasListItem
) => {
	const {
		status,
		id,
		userRole,
		withSpd,
		spdStatus,
		userId,
		createdBy,
		notaDinasPdId,
		canCreateNotaDinas,
		onCreateNotaDinas
	} = props;
	const actions = getPerjalananDinasActions({
		status,
		userRole,
		withSpd,
		spdStatus,
		userId,
		createdBy
	});

	const listTitle = TITLES.list;
	const items: Array<{
		key: string;
		title: string;
		icon: LucideIcon;
		href?: string;
		onClick?: () => void;
	}> = ACTION_ICONS.filter(({ key }) => actions.has(key)).map(({ key, Icon, isConfirm }) => {
		const actionStr = key.toLowerCase();
		const title = TITLES[actionStr as PerjalananDinasAction]?.replace(listTitle, '')?.trim();
		let href = `${PATHNAME}/${id}/${actionStr}`;
		if (isConfirm) href = `${PATHNAME}/${id}/confirm/${actionStr}`;
		return { key: actionStr, title, icon: Icon, href };
	});

	if (!notaDinasPdId && canCreateNotaDinas && onCreateNotaDinas) {
		items.push({
			key: 'create-nota-dinas',
			title: 'Buat Nota Dinas PD',
			icon: FilePlus2Icon,
			onClick: () => onCreateNotaDinas(id)
		});
	}

	if (items.length === 0) return null;
	return items;
};

export const PerjalananDinasListPage = () => {
	const router = useRouter();
	const { user } = useSessionContext();
	const [selectedPdId, setSelectedPdId] = useState<string | null>(null);
	const canCreateNotaDinas = getNotaDinasPdActions({ userRole: user?.role }).has('create');
	const { data, meta, isLoading, isRefetching, refetch } =
		usePaginationQuery<PerjalananDinasListItem>({
			endpoint: API_PATH,
			queryKey: QUERY_KEYS.list(),
			pathname: PATHNAME,
			params: PARAMS
		});
	const maxNumber = (data?.length + meta.startNumber)?.toString()?.length;
	return (
		<>
			{isRefetching && <Loading className='absolute z-20' />}
			<TableActionSection
				isFetching={isRefetching}
				onRefetch={refetch}
				pathname={PATHNAME}
				status={{ items: STATUS_PERJALANAN_DINAS, name: 'status', clearParams: ['page'] }}
				tahun={{ clearParams: ['page'], defaultValue: PARAMS.tahun }}
			>
				<Button
					disabled={isRefetching}
					nativeButton={false}
					render={<Link href={`${AGENDA_PATHNAME}?tab=PERJALANAN-DINAS`} prefetch={false} />}
					variant='outline'
				>
					<BookOpenIcon />
					Buku Register
				</Button>
				<Button
					disabled={isRefetching}
					nativeButton={false}
					render={<Link href={REKAP_PATHNAME} prefetch={false} />}
					variant='outline'
				>
					<ChartBarIcon />
					Rekap
				</Button>
			</TableActionSection>
			<TableSection>
				<TableHeaderSticky>
					<TableRow>
						<TableHead>No.</TableHead>
						<TableHeadSort columnName='maksudPd'>Maksud (Lanjutan)</TableHeadSort>
						<TableHeadSort columnName='tempatTujuan'>Tempat Tujuan</TableHeadSort>
						<TableHead>Pelaksana</TableHead>
						<TableHeadSort columnName='tanggalBerangkat' firstSort='desc'>
							Tanggal
						</TableHeadSort>
						<TableHead className='text-center'>#</TableHead>
					</TableRow>
				</TableHeaderSticky>
				<TableBodyData
					data={data}
					getMenu={getActionItems}
					isLoading={isLoading}
					maxNumber={maxNumber}
					menuArgs={{
						userRole: user?.role,
						userId: user?.id,
						canCreateNotaDinas,
						onCreateNotaDinas: (id: string) => setSelectedPdId(id)
					}}
					skeletonRows={meta.limit}
					startNumber={meta.startNumber}
					totalColumns={6}
				>
					{(item) => (
						<>
							<TableCell className='font-medium'>
								{item.maksudPd} {item.isLanjutan ? `(${item.maksudPdLanjutan})` : ''}
							</TableCell>

							<TableCell>{item.tempatTujuan}</TableCell>
							<TableCell>
								<PelaksanaList items={item.namaPelaksana} />
							</TableCell>
							<TableCell>
								<TanggalList
									pathname={PATHNAME}
									perjalananDinasId={item.id}
									spdStatus={item.spdStatus}
									status={item.status}
									tanggal={item.tanggal}
									tanggalBerangkat={item.tanggalBerangkat}
									tanggalPulang={item.tanggalPulang}
									tanggalSpd={item.spdTanggal}
									withSpd={item.withSpd}
								/>
							</TableCell>
						</>
					)}
				</TableBodyData>
			</TableSection>
			<TablePaginationSection {...meta} />
			<PilihModeGenerateDialog
				description='Pilih apakah isian Nota Dinas PD akan disusun otomatis menggunakan AI atau diisi langsung dari data Perjalanan Dinas.'
				onOpenChange={(open) => {
					if (!open) setSelectedPdId(null);
				}}
				onSelect={(gunakanAi) => {
					if (!selectedPdId) return;
					const targetId = selectedPdId;
					setSelectedPdId(null);
					router.push(
						`${NOTA_DINAS_PATHNAME}/create?perjalananDinasId=${targetId}&ai=${gunakanAi}` as never
					);
				}}
				open={Boolean(selectedPdId)}
				title='Buat Nota Dinas PD'
			/>
		</>
	);
};
