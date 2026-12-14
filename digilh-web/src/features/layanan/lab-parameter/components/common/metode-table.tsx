'use client';

import {
	CheckCircle2Icon,
	EditIcon,
	ListIcon,
	PowerIcon,
	PowerOffIcon,
	Trash2Icon
} from 'lucide-react';

import { Link } from '@/shared/components/ui/link';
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
import { formatCurrency } from '@/shared/utils/number';
import { type LabParameterAction, PATHNAME } from '../../constants';
import type { LabMetodeParameterItem } from '../../types';

type MetodeTableProps = {
	parameterId: string;
	items: LabMetodeParameterItem[];
	permissions: Set<LabParameterAction>;
	title?: string;
};

export const MetodeTable = ({ parameterId, items, permissions, title }: MetodeTableProps) => {
	const canUpdate = permissions.has('edit');
	const canDelete = permissions.has('delete');
	return (
		<section className='space-y-2' data-slot='table-section'>
			<h3 className='card flex items-center gap-2 py-3 text-sm font-semibold'>
				<ListIcon className='size-4' />
				Daftar Metode Analisis & Biaya Retribusi {title ? `- ${title}` : ''}
			</h3>
			<div className='table-container p-2' data-slot='table-container'>
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead>Nama Metode Analisis</TableHead>
							<TableHead className='text-center'>Biaya Retribusi</TableHead>
							<TableHead>Dasar Hukum Biaya</TableHead>
							<TableHead>Dokumen IK</TableHead>
							<TableHead className='text-center'>Status</TableHead>
							{(canUpdate || canDelete) && <TableHead className='w-28 text-right'>Aksi</TableHead>}
						</TableRow>
					</TableHeader>
					<TableBody>
						{items.length === 0 ? (
							<TableRow>
								<TableCell
									className='text-muted-foreground h-20 text-center text-xs'
									colSpan={canUpdate || canDelete ? 6 : 5}
								>
									Belum ada metode analisis yang terdaftar untuk parameter ini.
								</TableCell>
							</TableRow>
						) : (
							items.map((metode) => {
								const isActive = metode.status === STATUS.ACTIVE;
								return (
									<TableRow key={metode.id}>
										<TableCell>
											<div className='flex flex-col gap-0.5'>
												<span className='font-medium'>{metode.namaMetode}</span>
												{metode.keterangan && (
													<span className='text-muted-foreground text-xs'>{metode.keterangan}</span>
												)}
											</div>
										</TableCell>
										<TableCell className='text-right font-medium'>
											{formatCurrency(Number(metode.biaya) || 0)}
										</TableCell>
										<TableCell className='text-xs'>
											{metode.dasarHukumBiaya || <span className='text-muted-foreground'>-</span>}
										</TableCell>
										<TableCell className='text-xs'>
											{metode.instruksiKerjaDokumenId ? (
												<span className='text-primary inline-flex items-center gap-1'>
													<CheckCircle2Icon className='size-3.5' />
													<span>Dokumen IK</span>
												</span>
											) : (
												<span className='text-muted-foreground'>-</span>
											)}
										</TableCell>
										<TableCell className='text-center'>
											<StatusBadge status={metode.status} />
										</TableCell>
										{(canUpdate || canDelete) && (
											<TableCell className='text-right'>
												<div className='flex items-center justify-end gap-1'>
													{canUpdate && (
														<>
															<Button
																nativeButton={false}
																render={<Link href={`${PATHNAME}/${parameterId}/metode/${metode.id}/edit`} />}
																size='icon-xs'
																title='Ubah Metode'
																variant='ghost'
															>
																<EditIcon className='size-3.5' />
															</Button>
															<Button
																nativeButton={false}
																render={
																	<Link
																		href={`${PATHNAME}/${parameterId}/metode/${metode.id}/confirm/${
																			isActive ? 'deactivate' : 'activate'
																		}`}
																	/>
																}
																size='icon-xs'
																title={isActive ? 'Nonaktifkan Metode' : 'Aktifkan Metode'}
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
																<Link href={`${PATHNAME}/${parameterId}/metode/${metode.id}/confirm/delete`} />
															}
															size='icon-xs'
															title='Hapus Metode'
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
