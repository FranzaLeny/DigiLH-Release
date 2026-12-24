'use client';

import {
	BookOpenIcon,
	EyeIcon,
	FilePlus2Icon,
	HashIcon,
	type LucideIcon,
	PenSquareIcon,
	PrinterIcon,
	TrashIcon,
	XIcon
} from 'lucide-react';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { PATHNAME as AGENDA_PATHNAME } from '@/features/umum/agenda/constants';
import { PATHNAME as NOTA_DINAS_PD_PATHNAME } from '@/features/umum/nota-dinas-pd/constants';
import { PenomoranSearchParam } from '@/features/umum/penomoran/components/common/field-penomoran';
import { SkpdSearchParam } from '@/features/umum/skpd/components/common/field-skpd';
import { useGetSkpdDetail } from '@/features/umum/skpd/hooks';
import { PATHNAME as SURAT_PENGANTAR_PATHNAME } from '@/features/umum/surat-pengantar/constants';
import { Link } from '@/shared/components/ui/link';
import { Loading } from '@/shared/components/ui/loading';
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
import { KATEGORI_SURAT_KELUAR } from '@/shared/constants/surat';
import { usePaginationQuery } from '@/shared/hooks/use-pagination-query';
import { useTahun } from '@/shared/hooks/use-tahun';
import { resolveNomorSuratPreview } from '@/shared/utils/format';
import {
	API_PATH,
	getKategoriSuratKeluarLabel,
	PATHNAME,
	QUERY_KEYS,
	STATUS_SURAT_KELUAR,
	type SuratKeluarAction,
	TITLES
} from '../../constants';
import { getSuratKeluarActions } from '../../service';
import type { SuratKeluarListItem } from '../../types';

const ACTION_ICONS: { key: SuratKeluarAction; Icon: LucideIcon; isConfirm?: boolean }[] = [
	{ key: 'view', Icon: EyeIcon },
	{ key: 'edit', Icon: PenSquareIcon },
	{ key: 'register-number', Icon: HashIcon, isConfirm: true },
	{ key: 'revoke-register-number', Icon: XIcon, isConfirm: true },
	{ key: 'delete', Icon: TrashIcon, isConfirm: true }
];

const PARAMS = { limit: 10, sort: ['status', '-tanggal', 'createdAt'] };

const getActionItems = (props: { userRole?: string | null } & SuratKeluarListItem) => {
	const { status, id, userRole, suratPengantarId, notaDinasPdId } = props;
	const actions = getSuratKeluarActions({ status, userRole });

	if (actions.size === 0) return null;
	const listTitle = TITLES.list;
	const items: { key: string; title: string; icon: LucideIcon; href: string }[] =
		ACTION_ICONS.filter(({ key }) => actions.has(key)).map(({ key, Icon, isConfirm }) => {
			if (notaDinasPdId && key === 'view') {
				return {
					key,
					title: 'Lihat Nota Dinas PD',
					icon: Icon,
					href: `${NOTA_DINAS_PD_PATHNAME}/${notaDinasPdId}/view`
				};
			}
			if (notaDinasPdId && key === 'edit') {
				return {
					key,
					title: 'Ubah Nota Dinas PD',
					icon: Icon,
					href: `${NOTA_DINAS_PD_PATHNAME}/${notaDinasPdId}/edit`
				};
			}
			if (notaDinasPdId && key === 'register-number') {
				return {
					key,
					title: 'Ambil Nomor Nota Dinas PD',
					icon: Icon,
					href: `${NOTA_DINAS_PD_PATHNAME}/${notaDinasPdId}/confirm/register-number`
				};
			}
			if (notaDinasPdId && key === 'revoke-register-number') {
				return {
					key,
					title: 'Batalkan Nomor Nota Dinas PD',
					icon: Icon,
					href: `${NOTA_DINAS_PD_PATHNAME}/${notaDinasPdId}/confirm/revoke-register-number`
				};
			}
			if (notaDinasPdId && key === 'delete') {
				return {
					key,
					title: 'Hapus Nota Dinas PD',
					icon: Icon,
					href: `${NOTA_DINAS_PD_PATHNAME}/${notaDinasPdId}/confirm/delete`
				};
			}
			if (suratPengantarId && key === 'edit') {
				return {
					key,
					title: 'Ubah Surat Pengantar',
					icon: Icon,
					href: `${SURAT_PENGANTAR_PATHNAME}/${suratPengantarId}/edit`
				};
			}
			if (suratPengantarId && key === 'register-number') {
				return {
					key,
					title: 'Ambil Nomor Surat Pengantar',
					icon: Icon,
					href: `${SURAT_PENGANTAR_PATHNAME}/${suratPengantarId}/confirm/register-number`
				};
			}
			if (suratPengantarId && key === 'revoke-register-number') {
				return {
					key,
					title: 'Batalkan Nomor Surat Pengantar',
					icon: Icon,
					href: `${SURAT_PENGANTAR_PATHNAME}/${suratPengantarId}/confirm/revoke-register-number`
				};
			}
			if (suratPengantarId && key === 'delete') {
				return {
					key,
					title: 'Hapus Surat Pengantar',
					icon: Icon,
					href: `${SURAT_PENGANTAR_PATHNAME}/${suratPengantarId}/confirm/delete`
				};
			}
			const title = TITLES[key]?.replace(listTitle, '');
			let href = `${PATHNAME}/${id}/${key}`;
			if (isConfirm) href = `${PATHNAME}/${id}/confirm/${key}`;
			return { key, title: title.trim(), icon: Icon, href };
		});
	if (suratPengantarId) {
		items.push({
			key: 'cetak-surat-pengantar',
			title: 'Cetak Surat Pengantar',
			icon: PrinterIcon,
			href: `${SURAT_PENGANTAR_PATHNAME}/${suratPengantarId}/cetak`
		});
	}
	return items;
};

export const SuratKeluarListPage = () => {
	const { user, pegawai, isFetchingPegawai } = useSessionContext();
	const actions = getSuratKeluarActions({ userRole: user?.role });
	const { data: skpdDefault } = useGetSkpdDetail('default', {
		enabled: !pegawai?.skpdId && !isFetchingPegawai
	});

	const { tahun } = useTahun();
	const skpdId = pegawai?.skpdId || skpdDefault?.id;
	const hasUser = !!user;
	const hasSkpd = !!skpdId;

	const { data, meta, isLoading, isRefetching, refetch } = usePaginationQuery<SuratKeluarListItem>({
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
				status={{ items: STATUS_SURAT_KELUAR, name: 'status', clearParams: ['page'] }}
				tahun={{ clearParams: ['page'], defaultValue: tahun, multiple: false }}
			>
				<SkpdSearchParam defaultValue={skpdId} multiple={false} params={{ usedBy: 'surat-keluar' }} />
				<PenomoranSearchParam
					params={{ skpdId: skpdId || undefined, tahun, kategori: [...KATEGORI_SURAT_KELUAR] }}
				/>
				<Button
					disabled={isRefetching}
					nativeButton={false}
					render={<Link href={`${SURAT_PENGANTAR_PATHNAME}/create`} prefetch={false} />}
					variant='outline'
				>
					<FilePlus2Icon />
					Buat Surat Pengantar
				</Button>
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
						<TableHead>Kategori</TableHead>
						<TableHead>Nomor</TableHead>
						<TableHead>No. Surat / Template</TableHead>
						<TableHead>Perihal / Isi Ringkas</TableHead>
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
					menuArgs={{ userRole: user?.role }}
					skeletonRows={meta.limit}
					startNumber={meta.startNumber}
				>
					{(item) => (
						<>
							<TableCell className='font-medium'>{item.tanggal}</TableCell>
							<TableCell>
								<Badge variant='outline'>{getKategoriSuratKeluarLabel(item.kategori)}</Badge>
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
							<TableCell className='font-medium'>
								{item.kategori === 'SURAT-KEPUTUSAN' ? item.isiRingkas : item.perihal}
							</TableCell>
							<TableCell className='font-medium'>
								<div className='flex gap-1'>
									{item.tujuan && item.tujuan.length > 2
										? `${item.tujuan[0]}, ... +${item.tujuan.length - 1} tujuan`
										: item.tujuan?.map((v) => v).join(', ')}
								</div>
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
