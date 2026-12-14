'use client';

import { EditIcon, EyeIcon, ListIcon, PowerIcon, PowerOffIcon, Trash2Icon } from 'lucide-react';

import { Link } from '@/shared/components/ui/link';
import { Badge } from '@/shared/components/ui/shadcn/badge';
import { Button } from '@/shared/components/ui/shadcn/button';
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow
} from '@/shared/components/ui/shadcn/table';
import { StatusBadge } from '@/shared/components/ui/status';
import { STATUS } from '@/shared/constants/status';
import { JENIS_RUMUS_LABELS, type LabParameterAction, PATHNAME } from '../../constants';
import { formatAmbangBatasBakuMutu } from '../../service';
import type { LabBakuMutuRow } from '../../types';

type BakuMutuTableProps = {
	parameterId: string;
	satuan?: string | null;
	items: LabBakuMutuRow[];
	permissions: Set<LabParameterAction>;
	title?: string;
};

export const BakuMutuTable = ({
	parameterId,
	satuan,
	items,
	permissions,
	title
}: BakuMutuTableProps) => {
	const canView = permissions.has('view');
	const canUpdate = permissions.has('edit');
	const canDelete = permissions.has('delete');
	const hasActions = canView || canUpdate || canDelete;

	return (
		<section className='space-y-2' data-slot='table-section'>
			<h3 className='card flex items-center gap-2 py-3 text-sm font-semibold'>
				<ListIcon className='size-4' />
				Daftar Standar Baku Mutu {title ? `- ${title}` : ''}
			</h3>
			<div className='table-container p-2' data-slot='table-container'>
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead>Regulasi Acuan</TableHead>
							<TableHead>Jenis Rumus</TableHead>
							<TableHead>Ambang Batas</TableHead>
							<TableHead>Keterangan</TableHead>
							<TableHead className='text-center'>Status</TableHead>
							{hasActions && <TableHead className='w-32 text-right'>Aksi</TableHead>}
						</TableRow>
					</TableHeader>
					<TableBody>
						{items.length === 0 ? (
							<TableRow>
								<TableCell
									className='text-muted-foreground h-20 text-center text-xs'
									colSpan={hasActions ? 6 : 5}
								>
									Belum ada standar baku mutu yang terdaftar untuk parameter ini.
								</TableCell>
							</TableRow>
						) : (
							items.map((item) => {
								const isActive = item.status === STATUS.ACTIVE;
								return (
									<TableRow key={item.id}>
										<TableCell>
											<span className='font-medium'>{item.nomorRegulasi || '-'}</span>
										</TableCell>
										<TableCell>
											<Badge variant='secondary'>
												{JENIS_RUMUS_LABELS[item.jenisRumus] || item.jenisRumus}
											</Badge>
										</TableCell>
										<TableCell className='font-mono text-xs'>
											{formatAmbangBatasBakuMutu({ ...item, satuan })}
										</TableCell>
										<TableCell className='text-xs'>
											{item.keterangan || <span className='text-muted-foreground'>-</span>}
										</TableCell>
										<TableCell className='text-center'>
											<StatusBadge status={item.status} />
										</TableCell>
										{hasActions && (
											<TableCell className='text-right'>
												<div className='flex items-center justify-end gap-1'>
													{canView && (
														<Button
															nativeButton={false}
															render={<Link href={`${PATHNAME}/${parameterId}/baku-mutu/${item.id}/view`} />}
															size='icon-xs'
															title='Detail Baku Mutu'
															variant='ghost'
														>
															<EyeIcon className='size-3.5' />
														</Button>
													)}
													{canUpdate && (
														<>
															<Button
																nativeButton={false}
																render={<Link href={`${PATHNAME}/${parameterId}/baku-mutu/${item.id}/edit`} />}
																size='icon-xs'
																title='Ubah Baku Mutu'
																variant='ghost'
															>
																<EditIcon className='size-3.5' />
															</Button>
															<Button
																nativeButton={false}
																render={
																	<Link
																		href={`${PATHNAME}/${parameterId}/baku-mutu/${item.id}/confirm/${
																			isActive ? 'deactivate' : 'activate'
																		}`}
																	/>
																}
																size='icon-xs'
																title={isActive ? 'Nonaktifkan Baku Mutu' : 'Aktifkan Baku Mutu'}
																variant='ghost'
															>
																{isActive ? (
																	<PowerOffIcon className='size-3.5 text-amber-600' />
																) : (
																	<PowerIcon className='size-3.5 text-emerald-600' />
																)}
															</Button>
														</>
													)}
													{canDelete && (
														<Button
															nativeButton={false}
															render={
																<Link href={`${PATHNAME}/${parameterId}/baku-mutu/${item.id}/confirm/delete`} />
															}
															size='icon-xs'
															title='Hapus Baku Mutu'
															variant='ghost'
														>
															<Trash2Icon className='text-destructive size-3.5' />
														</Button>
													)}
												</div>
											</TableCell>
										)}
									</TableRow>
								);
							})
						)}
					</TableBody>
				</Table>
			</div>
		</section>
	);
};
