'use client';

import {
	ArchiveIcon,
	EyeIcon,
	FileEditIcon,
	GlobeIcon,
	type LucideIcon,
	PenSquareIcon,
	SendIcon,
	StarIcon,
	TrashIcon
} from 'lucide-react';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { ImageStorage } from '@/shared/components/ui/image';
import { Loading } from '@/shared/components/ui/loading';
import { Badge } from '@/shared/components/ui/shadcn/badge';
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
import { formatLongDate } from '@/shared/utils/date';
import {
	API_PATH,
	type BeritaAction,
	PATHNAME,
	QUERY_KEYS,
	STATUS_BERITA,
	TITLES
} from '../../constants';
import { getBeritaActions } from '../../service';
import type { BeritaListItem } from '../../types';

const ACTION_ICONS: { key: BeritaAction; Icon: LucideIcon; isConfirm?: boolean }[] = [
	{ key: 'view', Icon: EyeIcon },
	{ key: 'edit', Icon: PenSquareIcon },
	{ key: 'publish', Icon: GlobeIcon, isConfirm: true },
	{ key: 'archive', Icon: ArchiveIcon, isConfirm: true },
	{ key: 'draft', Icon: FileEditIcon, isConfirm: true },
	{ key: 'delete', Icon: TrashIcon, isConfirm: true },
	{ key: 'submit', Icon: SendIcon, isConfirm: true }
];

const PARAMS = { limit: 10 };

const getActionItems = (props: { userRole?: string | null } & BeritaListItem) => {
	const { status, id, userRole } = props;
	const actions = getBeritaActions({ status, userRole });

	if (actions.size === 0) return null;
	const listTitle = TITLES.list;
	return ACTION_ICONS.filter(({ key }) => actions.has(key)).map(({ key, Icon, isConfirm }) => {
		const title = TITLES[key]?.replace(listTitle, '');
		let href = `${PATHNAME}/${id}/${key}`;
		if (isConfirm) href = `${PATHNAME}/${id}/confirm/${key}`;
		return { key, title: title.trim(), icon: Icon, href };
	});
};

export const BeritaListPage = () => {
	const { user } = useSessionContext();
	const canCreate = getBeritaActions({ userRole: user?.role }).has('create');
	const { data, meta, isLoading, isRefetching, refetch } = usePaginationQuery<BeritaListItem>({
		endpoint: API_PATH,
		queryKey: QUERY_KEYS.list(),
		pathname: PATHNAME,
		params: PARAMS
	});
	const maxNumber = ((data?.length ?? 0) + meta.startNumber)?.toString()?.length;

	return (
		<>
			{isRefetching && <Loading className='absolute z-20' />}
			<TableActionSection
				isRefetching={isRefetching}
				onRefetch={refetch}
				pathname={PATHNAME}
				showCreateButton={canCreate}
				status={{ items: STATUS_BERITA, multiple: false, name: 'status', clearParams: ['page'] }}
			/>
			<TableSection>
				<TableHeaderSticky>
					<TableRow>
						<TableHead>No.</TableHead>
						<TableHead>Sampul</TableHead>
						<TableHead>Judul Berita</TableHead>
						<TableHead>Kategori</TableHead>
						<TableHead className='text-center'>Views</TableHead>
						<TableHead>Tanggal</TableHead>
						<TableHead className='text-center'>Status</TableHead>
						<TableHead className='text-right'>Aksi</TableHead>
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
								<div className='bg-muted relative h-12 w-16 overflow-hidden rounded-md border'>
									<ImageStorage
										alt={item.judul}
										className='h-full w-full object-cover'
										height={60}
										src={item.gambarSampul || '/images/landing/program-edukasi.webp'}
										width={80}
									/>
								</div>
							</TableCell>
							<TableCell className='max-w-md'>
								<div className='flex flex-col gap-1'>
									<div className='flex items-center gap-1.5'>
										<span className='text-foreground line-clamp-1 text-sm font-semibold'>{item.judul}</span>
										{item.apakahHeadline && (
											<Badge
												className='gap-1 bg-amber-500/15 text-[10px] text-amber-700 dark:text-amber-300'
												variant='outline'
											>
												<StarIcon className='size-2.5 fill-amber-500' />
												Headline
											</Badge>
										)}
									</div>
									<p className='text-muted-foreground line-clamp-1 text-xs'>{item.ringkasan}</p>
									{item.tags && item.tags.length > 0 && (
										<div className='flex flex-wrap gap-1 pt-0.5'>
											{item.tags.slice(0, 3).map((tag: string) => (
												<span
													className='bg-muted py-0.2 text-muted-foreground rounded px-1.5 text-[10px]'
													key={tag}
												>
													#{tag}
												</span>
											))}
											{item.tags.length > 3 && (
												<span className='text-muted-foreground text-[10px]'>+{item.tags.length - 3}</span>
											)}
										</div>
									)}
								</div>
							</TableCell>
							<TableCell className='text-xs font-medium'>
								{item.kategori ? (
									<Badge className='text-xs font-normal' variant='secondary'>
										{item.kategori.nama}
									</Badge>
								) : (
									<span className='text-muted-foreground text-xs'>-</span>
								)}
							</TableCell>
							<TableCell className='text-center font-mono text-xs'>{item.views || 0}</TableCell>
							<TableCell className='text-xs whitespace-nowrap'>
								{formatLongDate(item.publishedAt || item.createdAt)}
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
