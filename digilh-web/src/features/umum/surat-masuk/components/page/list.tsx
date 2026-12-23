'use client';

import {
	BookOpenIcon,
	EyeIcon,
	FileCheck2Icon,
	LockIcon,
	type LucideIcon,
	PenSquareIcon,
	PrinterIcon,
	TrashIcon,
	UnlockIcon
} from 'lucide-react';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { PATHNAME as AGENDA_PATHNAME } from '@/features/umum/agenda/constants';
import { PenomoranSearchParam } from '@/features/umum/penomoran/components/common/field-penomoran';
import { SkpdSearchParam } from '@/features/umum/skpd/components/common/field-skpd';
import { useGetSkpdDetail } from '@/features/umum/skpd/hooks';
import { Link } from '@/shared/components/ui/link';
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
import { useTahun } from '@/shared/hooks/use-tahun';
import { formatLongDate } from '@/shared/utils/date';
import {
	API_PATH,
	PATHNAME,
	QUERY_KEYS,
	STATUS_SURAT_MASUK,
	type SuratMasukAction,
	TITLES
} from '../../constants';
import { getSuratMasukActions } from '../../service';
import type { SuratMasukListItem } from '../../types';

const ACTION_ICONS: { key: SuratMasukAction; Icon: LucideIcon; isConfirm?: boolean }[] = [
	{ key: 'view', Icon: EyeIcon },
	{ key: 'edit', Icon: PenSquareIcon },
	{ key: 'lock', Icon: LockIcon, isConfirm: true },
	{ key: 'unlock', Icon: UnlockIcon, isConfirm: true },
	{ key: 'disposisi', Icon: PrinterIcon },
	{ key: 'tandaTerima', Icon: FileCheck2Icon },
	{ key: 'delete', Icon: TrashIcon, isConfirm: true }
];

const PARAMS = { limit: 10, sort: ['-tanggalTerima', '-noUrut'] };

const getActionItems = (props: { userRole?: string | null } & SuratMasukListItem) => {
	const { status, id, userRole } = props;
	const actions = getSuratMasukActions({ status, userRole });

	if (actions.size === 0) return null;
	const listTitle = TITLES.list;
	return ACTION_ICONS.filter(({ key }) => actions.has(key)).map(({ key, Icon, isConfirm }) => {
		const title = TITLES[key]?.replace(listTitle, '');
		let href = `${PATHNAME}/${id}/${key}`;
		if (key === 'tandaTerima') href = `${PATHNAME}/${id}/tanda-terima`;
		else if (isConfirm) href = `${PATHNAME}/${id}/confirm/${key}`;
		return { key, title: title.trim(), icon: Icon, href };
	});
};

export const SuratMasukListPage = () => {
	const { user, pegawai, isFetchingPegawai } = useSessionContext();
	const actions = getSuratMasukActions({ userRole: user?.role });
	const { data: skpdDefault } = useGetSkpdDetail('default', {
		enabled: !pegawai?.skpdId && !isFetchingPegawai
	});

	const { tahun } = useTahun();
	const skpdId = pegawai?.skpdId || skpdDefault?.id;
	const hasUser = !!user;
	const hasSkpd = !!skpdId;

	const { data, meta, isLoading, isRefetching, refetch } = usePaginationQuery<SuratMasukListItem>({
		endpoint: API_PATH,
		queryKey: QUERY_KEYS.list(),
		pathname: PATHNAME,
		enabled: hasUser && hasSkpd,
		params: { ...PARAMS, skpdId: skpdId || undefined, tahun }
	});
	const maxNumber = (data?.length + meta.startNumber)?.toString()?.length;

	return (
		<>
			{isRefetching && <Loading className='absolute z-20' />}
			<TableActionSection
				isRefetching={isRefetching}
				onRefetch={refetch}
				pathname={PATHNAME}
				showCreateButton={actions.has('create')}
				status={{ items: STATUS_SURAT_MASUK, name: 'status', clearParams: ['page'] }}
				tahun={{ clearParams: ['page'], defaultValue: tahun, multiple: false }}
			>
				<SkpdSearchParam defaultValue={skpdId} multiple={false} params={{ usedBy: 'surat-masuk' }} />
				<PenomoranSearchParam
					params={{ kategori: 'SURAT-MASUK', skpdId: skpdId || undefined, tahun }}
				/>
				<Button
					disabled={isRefetching}
					nativeButton={false}
					render={<Link href={`${AGENDA_PATHNAME}?tab=SURAT-MASUK`} prefetch={false} />}
					variant='outline'
				>
					<BookOpenIcon />
					Agenda Surat
				</Button>
			</TableActionSection>
			<TableSection>
				<TableHeaderSticky>
					<TableRow>
						<TableHead>No.</TableHead>
						<TableHead>No. Agenda</TableHead>
						<TableHead>Tgl. Terima</TableHead>
						<TableHead>No. Surat</TableHead>
						<TableHead>Pengirim</TableHead>
						<TableHead>Perihal</TableHead>
						<TableHead>Penerima</TableHead>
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
					menuArgs={{ userRole: user?.role }}
					skeletonRows={meta.limit}
					startNumber={meta.startNumber}
				>
					{(item) => (
						<>
							<TableCell className='font-medium'>{item.noUrut || '-'}</TableCell>
							<TableCell>{formatLongDate(item.tanggalTerima)}</TableCell>
							<TableCell className='font-medium'>{item.noSurat}</TableCell>
							<TableCell>{item.pengirim}</TableCell>
							<TableCell className='max-w-xs truncate'>{item.perihal}</TableCell>
							<TableCell>{item.namaPenerima}</TableCell>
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
