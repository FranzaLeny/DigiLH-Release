'use client';

import { PenSquareIcon, PlusIcon, TrashIcon } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { Badge } from '@/shared/components/ui/shadcn/badge';
import { Button } from '@/shared/components/ui/shadcn/button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle
} from '@/shared/components/ui/shadcn/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/shadcn/tabs';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getResponseError } from '@/shared/lib/api-client';
import { QUERY_KEYS } from '../../constants';
import { useGetRkaSubGiatRinciKelompokList, useGetRkaSubGiatRinciKetList } from '../../hooks';
import { deleteRkaSubGiatRinciKel, deleteRkaSubGiatRinciKet } from '../../service';
import type { RkaSubGiatRinciKelRow, RkaSubGiatRinciKetRow } from '../../types';
import { KelompokDialog } from './kelompok-dialog';
import { KeteranganDialog } from './keterangan-dialog';

type ManageKelompokKeteranganDialogProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	rkaSubGiatId: string;
	rkaSubGiatAktifId: string;
	canModify: boolean;
};

export const ManageKelompokKeteranganDialog = ({
	open,
	onOpenChange,
	rkaSubGiatId,
	rkaSubGiatAktifId,
	canModify
}: ManageKelompokKeteranganDialogProps) => {
	const { invalidateQueries } = useReactQuery();
	const [kelDialogOpen, setKelDialogOpen] = useState(false);
	const [editingKel, setEditingKel] = useState<RkaSubGiatRinciKelRow | null>(null);
	const [ketDialogOpen, setKetDialogOpen] = useState(false);
	const [editingKet, setEditingKet] = useState<RkaSubGiatRinciKetRow | null>(null);
	const [deletingId, setDeletingId] = useState<string | null>(null);

	const { data: kelData, isFetching: isFetchingKel } = useGetRkaSubGiatRinciKelompokList(
		{ rkaSubGiatAktifId, limit: 500 },
		{ enabled: open && Boolean(rkaSubGiatAktifId) }
	);
	const { data: ketData, isFetching: isFetchingKet } = useGetRkaSubGiatRinciKetList(
		{ rkaSubGiatAktifId, limit: 500 },
		{ enabled: open && Boolean(rkaSubGiatAktifId) }
	);

	const handleDeleteKel = async (item: RkaSubGiatRinciKelRow) => {
		setDeletingId(item.id);
		try {
			await deleteRkaSubGiatRinciKel(item.id);
			await invalidateQueries(QUERY_KEYS.kelompokAll);
			toast.success('Kelompok dihapus', { description: `"${item.nama}" berhasil dihapus.` });
		} catch (e) {
			toast.error('Gagal menghapus kelompok', { description: getResponseError(e).description });
		} finally {
			setDeletingId(null);
		}
	};

	const handleDeleteKet = async (item: RkaSubGiatRinciKetRow) => {
		setDeletingId(item.id);
		try {
			await deleteRkaSubGiatRinciKet(item.id);
			await invalidateQueries(QUERY_KEYS.keteranganAll);
			toast.success('Keterangan dihapus', { description: `"${item.nama}" berhasil dihapus.` });
		} catch (e) {
			toast.error('Gagal menghapus keterangan', { description: getResponseError(e).description });
		} finally {
			setDeletingId(null);
		}
	};

	return (
		<>
			<Dialog onOpenChange={onOpenChange} open={open}>
				<DialogContent className='sm:max-w-2xl'>
					<DialogHeader>
						<DialogTitle>Kelola Kelompok & Keterangan</DialogTitle>
						<DialogDescription>
							Kelola daftar Pengelompokan Belanja / Paket Pekerjaan dan Keterangan untuk sub kegiatan ini.
						</DialogDescription>
					</DialogHeader>

					<Tabs defaultValue='kelompok'>
						<TabsList className='grid w-full grid-cols-2'>
							<TabsTrigger value='kelompok'>Kelompok / Paket</TabsTrigger>
							<TabsTrigger value='keterangan'>Keterangan</TabsTrigger>
						</TabsList>

						<TabsContent className='mt-4 space-y-3' value='kelompok'>
							{canModify && (
								<div className='flex justify-end'>
									<Button
										onClick={() => {
											setEditingKel(null);
											setKelDialogOpen(true);
										}}
										size='sm'
										type='button'
									>
										<PlusIcon className='mr-1.5 size-4' />
										Tambah Kelompok
									</Button>
								</div>
							)}
							<div className='max-h-80 divide-y overflow-y-auto rounded-md border'>
								{isFetchingKel && !kelData?.items?.length ? (
									<div className='text-muted-foreground p-6 text-center text-sm'>Memuat data...</div>
								) : !kelData?.items?.length ? (
									<div className='text-muted-foreground p-6 text-center text-sm'>
										Belum ada data kelompok.
									</div>
								) : (
									kelData.items.map((item) => (
										<div className='flex items-center justify-between gap-3 p-3 text-sm' key={item.id}>
											<div className='min-w-0 flex-1'>
												<div className='font-medium'>{item.nama}</div>
												<div className='mt-1 flex flex-wrap gap-1.5'>
													<Badge className='text-[10px]' variant='secondary'>
														{item.isPaket === 1 ? 'Paket Pekerjaan' : 'Pengelompokan Belanja'}
													</Badge>
													{item.namaJenisBarjas && (
														<Badge className='text-[10px]' variant='outline'>
															{item.namaJenisBarjas}
														</Badge>
													)}
												</div>
											</div>
											{canModify && (
												<div className='flex shrink-0 items-center gap-1'>
													<Button
														onClick={() => {
															setEditingKel(item);
															setKelDialogOpen(true);
														}}
														size='icon-sm'
														title='Ubah'
														type='button'
														variant='ghost'
													>
														<PenSquareIcon className='size-4' />
													</Button>
													<Button
														className='text-destructive hover:text-destructive'
														disabled={deletingId === item.id}
														onClick={() => handleDeleteKel(item)}
														size='icon-sm'
														title='Hapus'
														type='button'
														variant='ghost'
													>
														<TrashIcon className='size-4' />
													</Button>
												</div>
											)}
										</div>
									))
								)}
							</div>
						</TabsContent>

						<TabsContent className='mt-4 space-y-3' value='keterangan'>
							{canModify && (
								<div className='flex justify-end'>
									<Button
										onClick={() => {
											setEditingKet(null);
											setKetDialogOpen(true);
										}}
										size='sm'
										type='button'
									>
										<PlusIcon className='mr-1.5 size-4' />
										Tambah Keterangan
									</Button>
								</div>
							)}
							<div className='max-h-80 divide-y overflow-y-auto rounded-md border'>
								{isFetchingKet && !ketData?.items?.length ? (
									<div className='text-muted-foreground p-6 text-center text-sm'>Memuat data...</div>
								) : !ketData?.items?.length ? (
									<div className='text-muted-foreground p-6 text-center text-sm'>
										Belum ada data keterangan.
									</div>
								) : (
									ketData.items.map((item) => (
										<div className='flex items-center justify-between gap-3 p-3 text-sm' key={item.id}>
											<div className='min-w-0 flex-1'>
												<div className='font-medium'>{item.nama}</div>
												<Badge className='mt-1 text-[10px]' variant='outline'>
													{item.sipdId ? 'SIPD' : 'Lokal'}
												</Badge>
											</div>
											{canModify && (
												<div className='flex shrink-0 items-center gap-1'>
													<Button
														onClick={() => {
															setEditingKet(item);
															setKetDialogOpen(true);
														}}
														size='icon-sm'
														title='Ubah'
														type='button'
														variant='ghost'
													>
														<PenSquareIcon className='size-4' />
													</Button>
													<Button
														className='text-destructive hover:text-destructive'
														disabled={deletingId === item.id}
														onClick={() => handleDeleteKet(item)}
														size='icon-sm'
														title='Hapus'
														type='button'
														variant='ghost'
													>
														<TrashIcon className='size-4' />
													</Button>
												</div>
											)}
										</div>
									))
								)}
							</div>
						</TabsContent>
					</Tabs>
				</DialogContent>
			</Dialog>

			<KelompokDialog
				initialData={editingKel}
				onOpenChange={setKelDialogOpen}
				open={kelDialogOpen}
				rkaSubGiatId={rkaSubGiatId}
			/>
			<KeteranganDialog
				initialData={editingKet}
				onOpenChange={setKetDialogOpen}
				open={ketDialogOpen}
				rkaSubGiatId={rkaSubGiatId}
			/>
		</>
	);
};
