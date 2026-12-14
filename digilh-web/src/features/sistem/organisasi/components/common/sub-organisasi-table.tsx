'use client';

import { EyeIcon, PenSquareIcon, PlusCircleIcon, TrashIcon } from 'lucide-react';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { Link } from '@/shared/components/ui/link';
import { Badge } from '@/shared/components/ui/shadcn/badge';
import { Button } from '@/shared/components/ui/shadcn/button';
import {
	TableBodyData,
	TableCell,
	TableHead,
	TableHeaderSticky,
	TableRow,
	TableSection
} from '@/shared/components/ui/table-data';
import { PATHNAME } from '../../constants';
import { getSubOrganisasiActions } from '../../service';
import type { SubOrganisasiRow } from '../../types';

type SubOrganisasiTableProps = { items: SubOrganisasiRow[] };

export const SubOrganisasiTable = ({ items }: SubOrganisasiTableProps) => {
	const { user } = useSessionContext();
	const allowedActions = getSubOrganisasiActions({ userRole: user?.role });

	const sortedItems = [...items].sort((a, b) => (a.urutan ?? 0) - (b.urutan ?? 0));

	const getMenu = (item: SubOrganisasiRow) => {
		const menuItems = [];
		if (allowedActions.has('view')) {
			menuItems.push({
				key: 'view',
				title: 'Detail',
				icon: EyeIcon,
				href: `${PATHNAME}/sub-organisasi/${item.id}/view`
			});
		}
		if (allowedActions.has('edit')) {
			menuItems.push({
				key: 'edit',
				title: 'Ubah',
				icon: PenSquareIcon,
				href: `${PATHNAME}/sub-organisasi/${item.id}/edit`
			});
		}
		if (allowedActions.has('delete')) {
			menuItems.push({
				key: 'delete',
				title: 'Hapus',
				icon: TrashIcon,
				href: `${PATHNAME}/sub-organisasi/${item.id}/confirm/delete`
			});
		}
		return menuItems;
	};

	return (
		<div className='space-y-4'>
			<div className='flex items-center justify-between'>
				<div>
					<h3 className='text-foreground text-base font-bold'>Daftar Bidang & Sub-Organisasi</h3>
					<p className='text-muted-foreground text-xs'>
						Struktur unit kedinasan yang ditampilkan pada katalog dan landing page DigiLH.
					</p>
				</div>
				{allowedActions.has('create') && (
					<Button
						nativeButton={false}
						render={<Link href={`${PATHNAME}/sub-organisasi/create`} prefetch={false} />}
						size='sm'
					>
						<PlusCircleIcon className='mr-1.5 size-4' />
						Tambah Bidang
					</Button>
				)}
			</div>

			<TableSection className='bg-card rounded-xl border shadow-2xs'>
				<TableHeaderSticky>
					<TableRow>
						<TableHead className='w-14 text-center'>No.</TableHead>
						<TableHead className='w-18 text-center'>Urutan</TableHead>
						<TableHead>Nama Bidang / Sub-Organisasi</TableHead>
						<TableHead>Kepala Bidang</TableHead>
						<TableHead className='text-center'>Jml Fungsi</TableHead>
						<TableHead className='w-16 text-center'>Aksi</TableHead>
					</TableRow>
				</TableHeaderSticky>
				<TableBodyData
					data={sortedItems}
					emptyText='Belum ada data bidang kedinasan'
					getMenu={getMenu}
					showNumber={true}
				>
					{(item) => (
						<>
							<TableCell className='text-center font-medium'>
								<Badge variant='outline'>{item.urutan ?? 0}</Badge>
							</TableCell>
							<TableCell className='font-semibold'>
								<div>
									<p className='text-foreground'>{item.nama}</p>
									{item.tugas && (
										<p className='text-muted-foreground line-clamp-1 text-xs font-normal'>{item.tugas}</p>
									)}
								</div>
							</TableCell>
							<TableCell className='text-muted-foreground text-xs'>{item.namaKepala || '-'}</TableCell>
							<TableCell className='text-center'>
								<Badge variant='secondary'>{item.fungsi?.length ?? 0} fungsi</Badge>
							</TableCell>
						</>
					)}
				</TableBodyData>
			</TableSection>
		</div>
	);
};
