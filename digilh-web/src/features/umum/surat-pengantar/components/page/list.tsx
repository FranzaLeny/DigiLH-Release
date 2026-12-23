'use client';

import {
	BookOpenIcon,
	EyeIcon,
	FileCheck2Icon,
	HashIcon,
	type LucideIcon,
	PenSquareIcon,
	PrinterIcon,
	TrashIcon,
	XIcon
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
import { resolveNomorSuratPreview } from '@/shared/utils/format';
import {
	API_PATH,
	PATHNAME,
	QUERY_KEYS,
	STATUS_SURAT_PENGANTAR,
	type SuratPengantarAction,
	TITLES
} from '../../constants';
import { getSuratPengantarActions } from '../../service';
import type { SuratPengantarListItem } from '../../types';

const ACTION_ICONS: { key: SuratPengantarAction; Icon: LucideIcon; isConfirm?: boolean }[] = [
	{ key: 'view', Icon: EyeIcon },
	{ key: 'edit', Icon: PenSquareIcon },
	{ key: 'register-number', Icon: HashIcon, isConfirm: true },
	{ key: 'revoke-register-number', Icon: XIcon, isConfirm: true },
	{ key: 'cetak', Icon: PrinterIcon },
	{ key: 'terima', Icon: FileCheck2Icon },
	{ key: 'delete', Icon: TrashIcon, isConfirm: true }
];

const PARAMS = { limit: 10, sort: ['status', '-tanggal', 'createdAt'] };

const getActionItems = (props: { userRole?: string | null } & SuratPengantarListItem) => {
	const { status, id, userRole } = props;
	const actions = getSuratPengantarActions({ status, userRole });

	if (actions.size === 0) return null;
	const listTitle = TITLES.list;
	return ACTION_ICONS.filter(({ key }) => actions.has(key)).map(({ key, Icon, isConfirm }) => {
		const title = TITLES[key]?.replace(listTitle, '');
		let href = `${PATHNAME}/${id}/${key}`;
		if (isConfirm) href = `${PATHNAME}/${id}/confirm/${key}`;
		return { key, title: title.trim(), icon: Icon, href };
	});
};

export const SuratPengantarListPage = () => {
	const { user, pegawai, isFetchingPegawai } = useSessionContext();
	const actions = getSuratPengantarActions({ userRole: user?.role });
	const { data: skpdDefault } = useGetSkpdDetail('default', {
		enabled: !pegawai?.skpdId && !isFetchingPegawai
	});

	const { tahun } = useTahun();
	const skpdId = pegawai?.skpdId || skpdDefault?.id;
	const hasUser = !!user;
	const hasSkpd = !!skpdId;

	const { data, meta, isLoading, isRefetching, refetch } =
		usePaginationQuery<SuratPengantarListItem>({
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
				status={{ items: STATUS_SURAT_PENGANTAR, name: 'status', clearParams: ['page'] }}
				tahun={{ clearParams: ['page'], defaultValue: tahun, multiple: false }}
			>
				<SkpdSearchParam
					defaultValue={skpdId}
					multiple={false}
					params={{ usedBy: 'surat-pengantar' }}
				/>
				<PenomoranSearchParam
					params={{ skpdId: skpdId || undefined, tahun, kategori: 'SURAT-KELUAR' }}
				/>
				<Button
					disabled={isRefetching}
					nativeButton={false}
					render={<Link href={AGENDA_PATHNAME} prefetch={false} />}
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
						<TableHead>Tanggal</TableHead>
						<TableHead>Nomor</TableHead>
						<TableHead>No. Surat / Template</TableHead>
						<TableHead>Perihal</TableHead>
						<TableHead>Tujuan</TableHead>
						<TableHead className='text-center'>Jml. Item</TableHead>
						<TableHead>Tanda Terima</TableHead>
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
							<TableCell className='font-medium whitespace-nowrap'>
								{formatLongDate(item.tanggal)}
							</TableCell>
							<TableCell className='font-medium'>{item.noUrut || '-'}</TableCell>
							<TableCell className='font-medium'>
								{resolveNomorSuratPreview({
									template: item.noTemplate,
									penomoranTemplate: item.penomoranTemplate,
									tanggal: item.tanggal,
									sifat: item.sifat,
									klasifikasiKode: item.klasifikasiKode,
									kode: item.penomoranKode,
									kodeSkpd: item.kodeSkpd,
									noUrut: item.noUrut,
									noPlaceholder: 'XXX'
								}) || (item.noUrut ? `#${item.noUrut}` : 'Template Penomoran Surat')}
							</TableCell>
							<TableCell className='font-medium'>{item.perihal || '-'}</TableCell>
							<TableCell className='font-medium'>
								<div className='flex gap-1'>
									{item.tujuan && item.tujuan.length > 2
										? `${item.tujuan[0]}, ... +${item.tujuan.length - 1} tujuan`
										: item.tujuan?.map((v) => v).join(', ') || '-'}
								</div>
							</TableCell>
							<TableCell className='text-center'>{item.jumlahItem}</TableCell>
							<TableCell>
								{item.namaPenerima ? (
									<div className='text-xs'>
										<div className='font-medium'>{item.namaPenerima}</div>
										{item.tanggalTerima && (
											<div className='text-muted-foreground'>{formatLongDate(item.tanggalTerima)}</div>
										)}
									</div>
								) : (
									<span className='text-muted-foreground text-xs'>Belum tercatat</span>
								)}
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
