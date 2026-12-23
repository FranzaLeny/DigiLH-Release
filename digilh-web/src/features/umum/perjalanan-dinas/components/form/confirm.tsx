'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';

import { QUERY_KEYS as PENOMORAN_QUERY_KEYS } from '@/features/umum/penomoran/constants';
import { CheckboxField } from '@/shared/components/field/checkbox';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { STATUS } from '@/shared/constants/status';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getResponseError } from '@/shared/lib/api-client';
import { resolveNomorSuratPreview } from '@/shared/utils/format';
import { PATHNAME, type PerjalananDinasAction, QUERY_KEYS, TITLES } from '../../constants';
import {
	deleteOnePerjalananDinas,
	proposePerjalananDinas,
	registerPerjalananDinas
} from '../../service';
import type { PerjalananDinas } from '../../types';

export type Action = Exclude<
	PerjalananDinasAction,
	'view' | 'edit' | 'create' | 'list' | 'copy' | 'laporan'
>;

type ActionConfigs = {
	[k in Action]: { title: string; label: string; successMessage: string; errorMessage: string };
};

export const actionConfigs: ActionConfigs = {
	delete: {
		title: TITLES.delete,
		label: 'Hapus Perjalanan Dinas',
		successMessage: 'Perjalanan dinas berhasil dihapus',
		errorMessage: 'Terjadi kesalahan saat menghapus perjalanan dinas'
	},
	register: {
		title: TITLES.register,
		label: 'Ambil Nomor',
		successMessage: 'Nomor berhasil diambil',
		errorMessage: 'Terjadi kesalahan saat mengambil nomor'
	},
	unregister: {
		title: TITLES.unregister,
		label: 'Batal Ambil Nomor',
		successMessage: 'Nomor berhasil dibatalkan',
		errorMessage: 'Terjadi kesalahan saat membatalkan nomor'
	},
	pending: {
		title: TITLES.pending,
		label: 'Ajukan Nomor',
		successMessage: 'Pengajuan nomor perjalanan dinas berhasil dikirim',
		errorMessage: 'Terjadi kesalahan saat mengajukan nomor perjalanan dinas'
	},
	cancel: {
		title: TITLES.cancel,
		label: 'Batalkan Pengajuan',
		successMessage: 'Pengajuan nomor perjalanan dinas berhasil dibatalkan',
		errorMessage: 'Terjadi kesalahan saat membatalkan pengajuan nomor perjalanan dinas'
	},
	reject: {
		title: TITLES.reject,
		label: 'Tolak Pengajuan',
		successMessage: 'Pengajuan nomor perjalanan dinas berhasil ditolak',
		errorMessage: 'Terjadi kesalahan saat menolak pengajuan nomor perjalanan dinas'
	}
};

const warningMessages: { [k in Action]: string } = {
	delete: 'Perjalanan Dinas dengan maksud: MAKSUD, akan dihapus.',
	register: 'Perjalanan Dinas dengan maksud: MAKSUD, akan diproses untuk pengambilan nomor dokumen.',
	unregister:
		'Perjalanan Dinas dengan maksud: MAKSUD, akan diproses untuk pembatalan nomor dokumen.',
	pending: 'Perjalanan Dinas dengan maksud: MAKSUD, akan diajukan untuk pengambilan nomor dokumen.',
	cancel:
		'Pengajuan nomor Perjalanan Dinas dengan maksud: MAKSUD, akan dibatalkan dan dikembalikan ke draft.',
	reject:
		'Pengajuan nomor Perjalanan Dinas dengan maksud: MAKSUD, akan ditolak dan dikembalikan kepada pembuat dokumen.'
};

export type ConfirmFormProps = { data: PerjalananDinas; action: Action; onClose?: () => void };

export const ConfirmForm = ({ data, action, onClose }: ConfirmFormProps) => {
	const router = useRouter();
	const { invalidateQueries } = useReactQuery();
	const [isPending, startTransition] = useTransition();

	const handleClose = () => {
		if (onClose) return onClose();
		router.push(PATHNAME);
	};

	const isProposeAction = action === 'pending' || action === 'cancel' || action === 'reject';
	const isRegisterAction = action === 'register' || action === 'unregister';
	const isDocumentAction = isRegisterAction || isProposeAction;

	const isDraftOrRejected = (s?: number | null) => s === STATUS.DRAFT || s === STATUS.REJECTED;

	const canProcessSt =
		action === 'register'
			? data.status !== STATUS.REGISTERED
			: action === 'unregister'
				? data.status === STATUS.REGISTERED
				: action === 'pending'
					? isDraftOrRejected(data.status)
					: data.status === STATUS.PENDING;

	const canProcessSpd =
		data.withSpd === 1 &&
		(action === 'register'
			? data.spdStatus !== STATUS.REGISTERED
			: action === 'unregister'
				? data.spdStatus === STATUS.REGISTERED
				: action === 'pending'
					? isDraftOrRejected(data.spdStatus)
					: data.spdStatus === STATUS.PENDING);

	const [stChecked, setStChecked] = useState(canProcessSt);
	const [spdChecked, setSpdChecked] = useState(canProcessSpd);

	const refetchData = () => {
		const tasks: Promise<unknown>[] = [invalidateQueries(QUERY_KEYS.all, { removeQuery: data.id })];
		if (action === 'register' || action === 'unregister') {
			tasks.push(
				invalidateQueries(PENOMORAN_QUERY_KEYS.all, { isIntercept: false }),
				invalidateQueries(QUERY_KEYS.registered(), { isIntercept: false })
			);
		}
		return Promise.all(tasks);
	};
	const config = actionConfigs[action];
	const warningActionMessage = warningMessages[action] || '';

	const { nomorSpd, nomorSt } = {
		nomorSt:
			resolveNomorSuratPreview({
				template: data.noTemplate,
				penomoranTemplate: data.penomoran?.template,
				tanggal: data.tanggal,
				sifat: 'B',
				klasifikasiKode: data.klasifikasi?.kode,
				kode: data.penomoran?.kode,
				kodeSkpd: data.penomoran?.kodeSkpd,
				noUrut: data.noUrut,
				noPlaceholder: '... ...'
			}) || (data.noUrut ? `#${data.noUrut}` : 'Template Buku Agenda'),
		nomorSpd:
			resolveNomorSuratPreview({
				template: data.spdNoTemplate,
				penomoranTemplate: data.spdPenomoran?.template,
				tanggal: data.spdTanggal,
				sifat: 'B',
				klasifikasiKode: data.spdKlasifikasi?.kode || data.klasifikasi?.kode,
				kode: data.spdPenomoran?.kode || data.penomoran?.kode,
				kodeSkpd: data.spdPenomoran?.kodeSkpd || data.penomoran?.kodeSkpd,
				noUrut: data.spdNoUrut,
				noPlaceholder: '... ...'
			}) || (data.spdNoUrut ? `#${data.spdNoUrut}` : 'Template Buku Agenda')
	};
	const isStFirst = (data.tanggal || '') <= (data.spdTanggal || data.tanggal || '');

	const handleStChange = (checked: boolean) => {
		setStChecked(checked);
		if (action === 'register' && !checked && isStFirst) {
			setSpdChecked(false);
		}
	};

	const handleSpdChange = (checked: boolean) => {
		setSpdChecked(checked);
		if (action === 'unregister' && !checked && !isStFirst) {
			setStChecked(false);
		}
	};

	const isStCheckboxDisabled =
		action === 'unregister'
			? !canProcessSt || (data.spdStatus === STATUS.REGISTERED && !spdChecked)
			: !canProcessSt;

	const isSpdCheckboxDisabled = !canProcessSpd;

	const hasActiveSelection = (canProcessSt && stChecked) || (canProcessSpd && spdChecked);
	const isSubmitDisabled = isPending || !config || (isDocumentAction && !hasActiveSelection);

	const handleAction = () => {
		startTransition(async () => {
			try {
				if (action === 'delete') {
					await deleteOnePerjalananDinas(data.id);
				} else {
					const willProcessSt = stChecked && canProcessSt;
					const willProcessSpd = spdChecked && canProcessSpd;

					let documentType: 'st' | 'spd' | undefined;
					if (willProcessSt && !willProcessSpd) {
						documentType = 'st';
					} else if (!willProcessSt && willProcessSpd) {
						documentType = 'spd';
					}

					if (isProposeAction) {
						const proposeAction =
							action === 'pending' ? 'propose' : action === 'cancel' ? 'cancel' : 'reject';
						await proposePerjalananDinas(data.id, { action: proposeAction, documentType });
					} else {
						await registerPerjalananDinas(data.id, { action, documentType });
					}
				}

				toast.success('Berhasil', { description: config?.successMessage || 'Aksi berhasil dilakukan' });
				await refetchData();
				handleClose();
			} catch (e) {
				const { description } = getResponseError(e);
				toast.error('Opps!!', {
					description: description || config?.errorMessage || 'Terjadi kesalahan saat memproses data'
				});
			}
		});
	};

	return (
		<>
			<LoadingOverlay isLoading={isPending}>{config.label}...</LoadingOverlay>
			<div className='confirm-content animate-soft-pulse flex flex-col gap-4 py-3'>
				<div>
					<p className='text-muted-foreground mb-3 text-sm'>
						{warningActionMessage
							.replace('MAKSUD', data.maksudPd)
							.replace('NOMOR_SPD', nomorSpd)
							.replace('NOMOR_ST', nomorSt)}
					</p>
				</div>

				{isDocumentAction && (
					<div className='border-border bg-muted/20 flex flex-col gap-3 rounded-lg border p-4'>
						<p className='text-foreground mb-1 text-sm font-semibold'>
							Pilih Dokumen untuk{' '}
							{action === 'register'
								? 'Diregister'
								: action === 'unregister'
									? 'Dibatalkan Registrasi'
									: action === 'pending'
										? 'Diajukan Nomor'
										: action === 'cancel'
											? 'Dibatalkan Pengajuan'
											: 'Ditolak Pengajuan'}
							:
						</p>

						<CheckboxField
							checked={stChecked}
							description={
								data.status === STATUS.REGISTERED
									? 'Sudah teregister'
									: data.status === STATUS.PENDING
										? 'Menunggu registrasi'
										: data.status === STATUS.REJECTED
											? 'Ditolak'
											: 'Draft'
							}
							disabled={isStCheckboxDisabled}
							label={`Surat Tugas (ST) ${data.noUrut ? `[${nomorSt}]` : ''}`}
							onCheckedChange={handleStChange}
						/>

						{data.withSpd === 1 && (
							<CheckboxField
								checked={spdChecked}
								description={
									data.spdStatus === STATUS.REGISTERED
										? 'Sudah teregister'
										: data.spdStatus === STATUS.PENDING
											? 'Menunggu registrasi'
											: data.spdStatus === STATUS.REJECTED
												? 'Ditolak'
												: 'Draft'
								}
								disabled={isSpdCheckboxDisabled}
								label={`Surat Perjalanan Dinas (SPD) ${data.spdNoUrut ? `[${nomorSpd}]` : ''}`}
								onCheckedChange={handleSpdChange}
							/>
						)}
					</div>
				)}

				<div>
					<p className='text-sm font-bold'>Apakah Anda Yakin?</p>
				</div>
			</div>
			<div className='confirm-actions mt-4 flex justify-end gap-2'>
				<Button disabled={isPending} onClick={handleClose} variant='outline'>
					Kembali
				</Button>
				<Button disabled={isSubmitDisabled} onClick={handleAction}>
					YA
				</Button>
			</div>
		</>
	);
};
