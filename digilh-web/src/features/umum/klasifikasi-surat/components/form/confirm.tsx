'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';

import { KATEGORI_PENOMORAN_OPTIONS } from '@/features/umum/penomoran/constants';
import type { PenomoranKategori } from '@/features/umum/penomoran/types';
import { CheckboxField } from '@/shared/components/field/checkbox';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { STATUS_LABEL } from '@/shared/constants/status';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getResponseError } from '@/shared/lib/api-client';
import { PATHNAME, QUERY_KEYS, type SuratKlasifikasiAction, TITLES } from '../../constants';
import {
	activateSuratKlasifikasi,
	archiveSuratKlasifikasi,
	deactivateSuratKlasifikasi,
	deleteOneSuratKlasifikasi,
	draftSuratKlasifikasi,
	lockSuratKlasifikasi,
	setKategoriSuratKlasifikasi
} from '../../service';
import type { SuratKlasifikasi } from '../../types';

export type Action = Exclude<
	SuratKlasifikasiAction,
	'view' | 'edit' | 'create' | 'list' | 'penomoran'
>;

type ActionConfigs = {
	[k in Action]: {
		title: string;
		dialogMessage: (nama: string, status: string) => string;
		successMessage: string;
		errorMessage: string;
	};
};

export const actionConfigs: ActionConfigs = {
	activate: {
		title: TITLES.activate,
		dialogMessage: (nama, status) =>
			`Surat Klasifikasi ${nama} dengan status ${status} akan diaktifkan.`,
		successMessage: 'Surat klasifikasi berhasil diaktifkan',
		errorMessage: 'Terjadi kesalahan saat mengaktifkan surat klasifikasi'
	},
	delete: {
		title: TITLES.delete,
		dialogMessage: (nama, status) =>
			`Surat Klasifikasi ${nama} dengan status ${status} akan dihapus secara permanen.`,
		successMessage: 'Surat klasifikasi berhasil dihapus',
		errorMessage: 'Terjadi kesalahan saat menghapus surat klasifikasi'
	},
	deactivate: {
		title: TITLES.deactivate,
		dialogMessage: (nama, status) =>
			`Surat Klasifikasi ${nama} dengan status ${status} akan dinonaktifkan.`,
		successMessage: 'Surat klasifikasi berhasil dinonaktifkan',
		errorMessage: 'Terjadi kesalahan saat menonaktifkan surat klasifikasi'
	},
	lock: {
		title: TITLES.lock,
		dialogMessage: (nama, status) =>
			`Surat Klasifikasi ${nama} dengan status ${status} akan dikunci.`,
		successMessage: 'Surat klasifikasi berhasil dikunci',
		errorMessage: 'Terjadi kesalahan saat mengunci surat klasifikasi'
	},
	draft: {
		title: TITLES.draft,
		dialogMessage: (nama, status) =>
			`Surat Klasifikasi ${nama} dengan status ${status} akan dikembalikan ke draf.`,
		successMessage: 'Surat klasifikasi berhasil dikembalikan ke draf',
		errorMessage: 'Terjadi kesalahan saat mengembalikan surat klasifikasi ke draf'
	},
	archive: {
		title: TITLES.archive,
		dialogMessage: (nama, status) =>
			`Surat Klasifikasi ${nama} dengan status ${status} akan diarsipkan.`,
		successMessage: 'Surat klasifikasi berhasil diarsipkan',
		errorMessage: 'Terjadi kesalahan saat mengarsipkan surat klasifikasi'
	},
	'set-kategori': {
		title: TITLES['set-kategori'],
		dialogMessage: (nama, status) =>
			`Pilih kategori penggunaan untuk Klasifikasi Surat ${nama} dengan status ${status}.`,
		successMessage: 'Kategori klasifikasi surat berhasil diperbarui',
		errorMessage: 'Terjadi kesalahan saat mengatur kategori klasifikasi surat'
	}
};

const queryKey = QUERY_KEYS.all;

const handleActionUser = {
	activate: (id: string) => activateSuratKlasifikasi(id),
	delete: (id: string) => deleteOneSuratKlasifikasi(id),
	deactivate: (id: string) => deactivateSuratKlasifikasi(id),
	lock: (id: string) => lockSuratKlasifikasi(id),
	draft: (id: string) => draftSuratKlasifikasi(id),
	archive: (id: string) => archiveSuratKlasifikasi(id)
};

export type ConfirmFormProps = { data: SuratKlasifikasi; action: Action; onClose?: () => void };

export const ConfirmForm = ({ data, action, onClose }: ConfirmFormProps) => {
	const router = useRouter();
	const { invalidateQueries } = useReactQuery();

	const [isPending, startTransition] = useTransition();
	const [selectedKategori, setSelectedKategori] = useState<PenomoranKategori[]>(
		data?.kategori?.length ? data.kategori : ['SURAT-KELUAR']
	);

	const handleToggleKategori = (value: PenomoranKategori, checked: boolean) => {
		setSelectedKategori((prev) =>
			checked
				? prev.includes(value)
					? prev
					: [...prev, value]
				: prev.filter((item) => item !== value)
		);
	};

	const refetcData = () => invalidateQueries(queryKey, { removeQuery: data.id });

	const config = actionConfigs[action];

	const handleClose = () => {
		if (onClose) return onClose();
		router.push(PATHNAME);
	};

	const handleAction = () => {
		startTransition(async () => {
			if (action === 'set-kategori') {
				await setKategoriSuratKlasifikasi(data.id, selectedKategori)
					.then(async () => {
						toast.success('Berhasil', {
							description: config?.successMessage || 'Kategori berhasil diperbarui'
						});
						await refetcData();
						handleClose();
					})
					.catch((e) => {
						const { description } = getResponseError(e);
						toast.error('Opps!!', {
							description: description || config?.errorMessage || 'Terjadi kesalahan saat memproses data'
						});
					});
				return;
			}
			const actionFn = handleActionUser[action];
			if (typeof actionFn !== 'function') {
				toast.error('Opps!!', {
					description: config?.errorMessage || 'Terjadi kesalahan saat memproses data'
				});
				return handleClose();
			}
			await actionFn(data.id)
				.then(async () => {
					toast.success('Berhasil', {
						description: config?.successMessage || 'Aksi berhasil dilakukan'
					});
					await refetcData();
					handleClose();
				})
				.catch((e) => {
					const { description } = getResponseError(e);
					toast.error('Opps!!', {
						description: description || config?.errorMessage || 'Terjadi kesalahan saat memproses data'
					});
				});
		});
	};

	const statusLabel =
		data?.status !== undefined && data?.status !== null
			? STATUS_LABEL[data.status]
			: 'Tidak Diketahui';

	return (
		<>
			<LoadingOverlay isLoading={isPending}>{config?.title || 'Memproses'}...</LoadingOverlay>
			<div className='confirm-content space-y-3'>
				<p>{config?.dialogMessage(data?.nama || '', statusLabel)}</p>
				{action === 'set-kategori' ? (
					<div className='border-border bg-muted/20 flex flex-col gap-3 rounded-lg border p-3'>
						<span className='text-foreground text-xs font-semibold'>Kategori Penggunaan Klasifikasi</span>
						<div className='grid grid-cols-1 gap-2 sm:grid-cols-2'>
							{KATEGORI_PENOMORAN_OPTIONS.map((opt) => (
								<CheckboxField
									checked={selectedKategori.includes(opt.value)}
									disabled={isPending}
									key={opt.value}
									label={opt.label}
									onCheckedChange={(checked) => handleToggleKategori(opt.value, Boolean(checked))}
								/>
							))}
						</div>
					</div>
				) : (
					<p className='font-bold'>Apakah Anda Yakin?</p>
				)}
			</div>
			<div className='confirm-actions'>
				<Button disabled={isPending} onClick={handleClose} variant='outline'>
					Kembali
				</Button>
				<Button
					disabled={isPending || !config || (action === 'set-kategori' && selectedKategori.length === 0)}
					onClick={handleAction}
				>
					YA
				</Button>
			</div>
		</>
	);
};
