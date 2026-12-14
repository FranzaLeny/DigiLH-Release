'use client';

import {
	ArchiveIcon,
	EyeIcon,
	FileEditIcon,
	LockIcon,
	LockOpenIcon,
	type LucideIcon,
	PenSquareIcon,
	TagIcon,
	TrashIcon,
	UserMinusIcon
} from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { KATEGORI_PENOMORAN_OPTIONS } from '@/features/umum/penomoran/constants';
import { Loading } from '@/shared/components/ui/loading';
import { Badge } from '@/shared/components/ui/shadcn/badge';
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectTrigger,
	SelectValue
} from '@/shared/components/ui/shadcn/select';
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
	STATUS_SURAT_KLASIFIKASI,
	type SuratKlasifikasiAction,
	TITLES
} from '../../constants';
import { getSuratKlasifikasiActions } from '../../service';
import type { SuratKlasifikasiListItem } from '../../types';

const ACTION_ICONS: { key: SuratKlasifikasiAction; Icon: LucideIcon; isConfirm?: boolean }[] = [
	{ key: 'view', Icon: EyeIcon },
	{ key: 'edit', Icon: PenSquareIcon },
	{ key: 'set-kategori', Icon: TagIcon, isConfirm: true },
	{ key: 'deactivate', Icon: UserMinusIcon, isConfirm: true },
	{ key: 'activate', Icon: LockOpenIcon, isConfirm: true },
	{ key: 'lock', Icon: LockIcon, isConfirm: true },
	{ key: 'draft', Icon: FileEditIcon, isConfirm: true },
	{ key: 'archive', Icon: ArchiveIcon, isConfirm: true },
	{ key: 'delete', Icon: TrashIcon, isConfirm: true }
];

const PARAMS = { limit: 10 };

const getActionItems = (props: { userRole?: string | null } & SuratKlasifikasiListItem) => {
	const { status, id, userRole } = props;
	const actions = getSuratKlasifikasiActions({ status, userRole });

	if (actions.size === 0) return null;
	const listTitle = TITLES.list;
	return ACTION_ICONS.filter(({ key }) => actions.has(key)).map(({ key, Icon, isConfirm }) => {
		const title = TITLES[key]?.replace(listTitle, '');
		let href = `${PATHNAME}/${id}/${key}`;
		if (isConfirm) href = `${PATHNAME}/${id}/confirm/${key}`;
		return { key, title: title.trim(), icon: Icon, href };
	});
};

export const SuratKlasifikasiListPage = () => {
	const { user } = useSessionContext();
	const searchParams = useSearchParams();
	const router = useRouter();
	const pathname = usePathname();
	const actions = getSuratKlasifikasiActions({ userRole: user?.role });

	const kategoriParam = searchParams.get('kategori');

	const { data, meta, isLoading, isRefetching, refetch } =
		usePaginationQuery<SuratKlasifikasiListItem>({
			endpoint: API_PATH,
			queryKey: QUERY_KEYS.list(),
			pathname: PATHNAME,
			params: PARAMS
		});
	const maxNumber = ((data?.length ?? 0) + (meta?.startNumber ?? 1))?.toString()?.length || 1;

	const handleFilterKategori = (val: string | null) => {
		const next = new URLSearchParams(searchParams);
		next.delete('page');
		if (!val || val === 'all') {
			next.delete('kategori');
		} else {
			next.set('kategori', val);
		}
		router.replace(`${pathname}?${next.toString()}`);
	};

	return (
		<>
			{isRefetching && <Loading className='absolute z-20' />}
			<TableActionSection
				isRefetching={isRefetching}
				onRefetch={refetch}
				pathname={PATHNAME}
				showCreateButton={actions.has('create')}
				status={{
					items: STATUS_SURAT_KLASIFIKASI,
					multiple: false,
					name: 'status',
					clearParams: ['page']
				}}
			>
				<Select onValueChange={handleFilterKategori} value={kategoriParam ?? 'all'}>
					<SelectTrigger className='h-9! w-48 text-xs!'>
						<SelectValue placeholder='Filter Kategori' />
					</SelectTrigger>
					<SelectContent>
						<SelectGroup>
							<SelectItem value='all'>Semua Kategori</SelectItem>
							{KATEGORI_PENOMORAN_OPTIONS.map((opt) => (
								<SelectItem key={opt.value} value={opt.value}>
									{opt.label}
								</SelectItem>
							))}
						</SelectGroup>
					</SelectContent>
				</Select>
			</TableActionSection>
			<TableSection>
				<TableHeaderSticky>
					<TableRow>
						<TableHead>No.</TableHead>
						<TableHead>Kode</TableHead>
						<TableHead>Nama</TableHead>
						<TableHead>Pertimbangan</TableHead>
						<TableHead>Keterangan</TableHead>
						<TableHead className='text-center'>Kategori</TableHead>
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
					{(item) => {
						const kategoriList = Array.isArray(item.kategori) ? item.kategori : [];

						return (
							<>
								<TableCell>{item.kode}</TableCell>
								<TableCell>{item.nama}</TableCell>
								<TableCell>{item.pertimbangan}</TableCell>
								<TableCell>{item.keterangan}</TableCell>
								<TableCell className='text-center'>
									<div className='flex flex-wrap justify-center gap-1'>
										{kategoriList.length > 0 ? (
											kategoriList.map((k) => (
												<Badge key={k} variant='secondary'>
													{KATEGORI_PENOMORAN_OPTIONS.find((opt) => opt.value === k)?.label || k}
												</Badge>
											))
										) : (
											<span className='text-muted-foreground'>-</span>
										)}
									</div>
								</TableCell>
								<TableCell className='text-center'>
									<StatusBadge status={item.status} />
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
