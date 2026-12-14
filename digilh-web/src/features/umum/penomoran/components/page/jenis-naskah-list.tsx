'use client';

import { PenSquareIcon, PlusCircleIcon, TrashIcon } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { FormCheckboxField } from '@/shared/components/field/checkbox';
import { FormStatusField } from '@/shared/components/field/status';
import { FormTextField } from '@/shared/components/field/text';
import { FormTextareaField } from '@/shared/components/field/textarea';
import { Loading, LoadingOverlay } from '@/shared/components/ui/loading';
import { Badge } from '@/shared/components/ui/shadcn/badge';
import { Button } from '@/shared/components/ui/shadcn/button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle
} from '@/shared/components/ui/shadcn/dialog';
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
import { STATUS } from '@/shared/constants/status';
import { usePaginationQuery } from '@/shared/hooks/use-pagination-query';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors, getResponseError } from '@/shared/lib/api-client';
import { zodResolver } from '@/shared/utils/zod';
import {
	API_PATH,
	INITIAL_JENIS_NASKAH_DEFAULT_VALUES,
	PATHNAME,
	QUERY_KEYS
} from '../../constants';
import {
	type InputJenisNaskahUpdateSchema,
	JenisNaskahCreateSchema,
	JenisNaskahUpdateSchema,
	type OutputJenisNaskahCreateSchema,
	type OutputJenisNaskahUpdateSchema
} from '../../schema';
import {
	createJenisNaskah,
	deleteJenisNaskah,
	getPenomoranActions,
	updateJenisNaskah
} from '../../service';
import type { JenisNaskahListItem } from '../../types';

const JENIS_NASKAH_PATHNAME = `${PATHNAME}/jenis-naskah`;
const JENIS_NASKAH_API_PATH = `${API_PATH}/jenis-naskah`;
const STATUS_JENIS_NASKAH = [STATUS.ACTIVE, STATUS.INACTIVE];

export const JenisNaskahListPage = () => {
	const { user } = useSessionContext();
	const { invalidateQueries } = useReactQuery();
	const { data, meta, isLoading, isRefetching, refetch } = usePaginationQuery<JenisNaskahListItem>({
		endpoint: JENIS_NASKAH_API_PATH,
		queryKey: QUERY_KEYS.jenisNaskahList(),
		params: { limit: 10 },
		pathname: JENIS_NASKAH_PATHNAME
	});

	const [dialogMode, setDialogMode] = useState<'create' | 'edit' | null>(null);
	const [editingItem, setEditingItem] = useState<JenisNaskahListItem | null>(null);
	const [deletingItem, setDeletingItem] = useState<JenisNaskahListItem | null>(null);
	const [isDeleting, setIsDeleting] = useState(false);

	const actions = getPenomoranActions({ userRole: user?.role });
	const canCreate = actions.has('create');

	const {
		handleSubmit,
		control,
		setError,
		reset,
		formState: { isSubmitting, isValid, isDirty }
	} = useForm<InputJenisNaskahUpdateSchema, unknown, OutputJenisNaskahUpdateSchema>({
		resolver: zodResolver(
			dialogMode === 'create' ? JenisNaskahCreateSchema : JenisNaskahUpdateSchema
		),
		mode: 'onTouched',
		defaultValues: INITIAL_JENIS_NASKAH_DEFAULT_VALUES
	});

	const openCreate = () => {
		setEditingItem(null);
		reset(INITIAL_JENIS_NASKAH_DEFAULT_VALUES);
		setDialogMode('create');
	};

	const openEdit = (item: JenisNaskahListItem) => {
		setEditingItem(item);
		reset({
			nama: item.nama,
			kode: item.kode ?? null,
			isTerpusat: Boolean(item.isTerpusat),
			deskripsi: item.deskripsi ?? null,
			status: item.status
		});
		setDialogMode('edit');
	};

	const closeDialog = () => {
		setDialogMode(null);
		setEditingItem(null);
	};

	const onSubmit = async (values: OutputJenisNaskahUpdateSchema) => {
		if (dialogMode === 'create') {
			const payload: OutputJenisNaskahCreateSchema = {
				nama: values.nama || '',
				kode: values.kode || null,
				isTerpusat: Boolean(values.isTerpusat),
				deskripsi: values.deskripsi || null
			};
			await createJenisNaskah(payload)
				.then(async () => {
					await invalidateQueries(QUERY_KEYS.jenisNaskahList());
					toast.success('Berhasil', { description: 'Jenis naskah berhasil ditambahkan' });
					closeDialog();
				})
				.catch((e) => {
					const keys = Object.keys(payload) as (keyof OutputJenisNaskahUpdateSchema)[];
					const { description, fieldErrors } = getFieldErrors(e, keys);
					toast.error('Gagal', {
						description: description || 'Terjadi kesalahan saat menambah jenis naskah'
					});
					fieldErrors.forEach(({ key, message }) => {
						setError(key, { message, type: 'value' });
					});
				});
		} else if (dialogMode === 'edit' && editingItem) {
			const payload: OutputJenisNaskahUpdateSchema = {
				nama: values.nama,
				kode: values.kode ?? null,
				isTerpusat: Boolean(values.isTerpusat),
				deskripsi: values.deskripsi ?? null,
				status: values.status
			};
			await updateJenisNaskah(editingItem.id, payload)
				.then(async () => {
					await invalidateQueries(QUERY_KEYS.all);
					toast.success('Berhasil', { description: 'Jenis naskah berhasil diperbarui' });
					closeDialog();
				})
				.catch((e) => {
					const keys = Object.keys(payload) as (keyof OutputJenisNaskahUpdateSchema)[];
					const { description, fieldErrors } = getFieldErrors(e, keys);
					toast.error('Gagal', {
						description: description || 'Terjadi kesalahan saat mengubah jenis naskah'
					});
					fieldErrors.forEach(({ key, message }) => {
						setError(key, { message, type: 'value' });
					});
				});
		}
	};

	const handleDelete = async () => {
		if (!deletingItem) return;
		setIsDeleting(true);
		await deleteJenisNaskah(deletingItem.id)
			.then(async () => {
				await invalidateQueries(QUERY_KEYS.all);
				toast.success('Berhasil', { description: 'Jenis naskah berhasil dihapus' });
				setDeletingItem(null);
			})
			.catch((e) => {
				const { description } = getResponseError(e);
				toast.error('Gagal', {
					description:
						description ||
						'Jenis naskah tidak dapat dihapus karena sedang digunakan oleh penomoran atau dokumen'
				});
			})
			.finally(() => {
				setIsDeleting(false);
			});
	};

	const maxNumber = (data?.length + meta.startNumber)?.toString()?.length;

	return (
		<>
			{isRefetching && <Loading className='absolute z-20' />}
			<TableActionSection
				extraActions={
					canCreate && (
						<Button disabled={isRefetching} onClick={openCreate} type='button'>
							<PlusCircleIcon className='size-4' />
							Tambah
						</Button>
					)
				}
				isRefetching={isRefetching}
				onRefetch={refetch}
				pathname={JENIS_NASKAH_PATHNAME}
				showCreateButton={false}
				status={{ items: STATUS_JENIS_NASKAH, name: 'status', clearParams: ['page'] }}
			/>
			<TableSection>
				<TableHeaderSticky>
					<TableRow>
						<TableHead>No.</TableHead>
						<TableHead>Nama Jenis Naskah</TableHead>
						<TableHead>Kode</TableHead>
						<TableHead className='text-center'>Terpusat</TableHead>
						<TableHead>Deskripsi</TableHead>
						<TableHead className='text-center'>Status</TableHead>
						<TableHead className='text-center'>#</TableHead>
					</TableRow>
				</TableHeaderSticky>
				<TableBodyData
					data={data}
					isLoading={isLoading}
					maxNumber={maxNumber}
					skeletonRows={meta.limit}
					startNumber={meta.startNumber}
				>
					{(item) => (
						<>
							<TableCell className='font-medium'>{item.nama}</TableCell>
							<TableCell className='font-mono'>{item.kode || '-'}</TableCell>
							<TableCell className='text-center'>
								<Badge variant={item.isTerpusat ? 'default' : 'secondary'}>
									{item.isTerpusat ? 'Terpusat' : 'Per SKPD'}
								</Badge>
							</TableCell>
							<TableCell>{item.deskripsi || '-'}</TableCell>
							<TableCell className='text-center'>
								<StatusBadge status={item.status} />
							</TableCell>
							<TableCell className='text-center'>
								<div className='flex items-center justify-center gap-1'>
									<Button
										onClick={() => openEdit(item)}
										size='icon-xs'
										title='Ubah Jenis Naskah'
										type='button'
										variant='outline'
									>
										<PenSquareIcon className='size-3.5' />
									</Button>
									<Button
										onClick={() => setDeletingItem(item)}
										size='icon-xs'
										title='Hapus Jenis Naskah'
										type='button'
										variant='destructive'
									>
										<TrashIcon className='size-3.5' />
									</Button>
								</div>
							</TableCell>
						</>
					)}
				</TableBodyData>
			</TableSection>
			<TablePaginationSection {...meta} />

			<Dialog modal={true} onOpenChange={(open) => !open && closeDialog()} open={!!dialogMode}>
				<DialogContent>
					<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
					<DialogHeader>
						<DialogTitle>
							{dialogMode === 'create' ? 'Tambah Jenis Naskah' : 'Ubah Jenis Naskah'}
						</DialogTitle>
						<DialogDescription>
							Kelola master jenis naskah untuk pengelompokan penomoran surat dokumen.
						</DialogDescription>
					</DialogHeader>
					<form
						className='flex flex-col gap-3'
						id='formUpsertJenisNaskah'
						onSubmit={handleSubmit(onSubmit)}
					>
						<FormTextField
							autoFocus
							control={control}
							fieldName='nama'
							label='Nama Jenis Naskah'
							placeholder='Contoh: Surat Tugas, Surat Keluar, Laporan Hasil Uji'
							required
						/>
						<FormTextField
							control={control}
							fieldName='kode'
							label='Kode Jenis Naskah'
							placeholder='Contoh: ST, SPD, LHU (opsional)'
						/>
						<FormCheckboxField
							control={control}
							description='Aktifkan bila penomoran jenis naskah ini dikelola terpusat'
							fieldName='isTerpusat'
							label='Penomoran Terpusat'
						/>
						{dialogMode === 'edit' && (
							<FormStatusField
								control={control}
								fieldName='status'
								items={STATUS_JENIS_NASKAH}
								label='Status'
							/>
						)}
						<FormTextareaField
							control={control}
							fieldName='deskripsi'
							label='Deskripsi'
							placeholder='Deskripsi singkat (opsional)'
						/>
					</form>
					<DialogFooter>
						<Button disabled={isSubmitting} onClick={closeDialog} type='button' variant='outline'>
							Batal
						</Button>
						<Button
							disabled={!isDirty || !isValid || isSubmitting}
							form='formUpsertJenisNaskah'
							type='submit'
						>
							Simpan
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			<Dialog
				modal={true}
				onOpenChange={(open) => !open && setDeletingItem(null)}
				open={!!deletingItem}
			>
				<DialogContent>
					<LoadingOverlay isLoading={isDeleting}>Menghapus...</LoadingOverlay>
					<DialogHeader>
						<DialogTitle>Hapus Jenis Naskah</DialogTitle>
						<DialogDescription>
							Apakah Anda yakin ingin menghapus jenis naskah <strong>{deletingItem?.nama}</strong>?
						</DialogDescription>
					</DialogHeader>
					<DialogFooter>
						<Button
							disabled={isDeleting}
							onClick={() => setDeletingItem(null)}
							type='button'
							variant='outline'
						>
							Batal
						</Button>
						<Button disabled={isDeleting} onClick={handleDelete} type='button' variant='destructive'>
							Ya, Hapus
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</>
	);
};
