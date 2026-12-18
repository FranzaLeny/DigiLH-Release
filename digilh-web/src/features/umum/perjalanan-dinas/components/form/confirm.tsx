'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';

import { QUERY_KEYS as PENOMORAN_QUERY_KEYS } from '@/features/umum/penomoran/constants';
import { CheckboxField } from '@/shared/components/field/checkbox';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { STATUS } from '@/shared/constants/status';
import { WC_NO_SPD, WC_NO_ST } from '@/shared/constants/surat';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getResponseError } from '@/shared/lib/api-client';
import { fillNomorSurat } from '@/shared/utils/format';
import { PATHNAME, type PerjalananDinasAction, QUERY_KEYS, TITLES } from '../../constants';
import { deleteOnePerjalananDinas, registerPerjalananDinas } from '../../service';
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
	}
};

const warningMessages: { [k in Action]: string } = {
	delete: 'Perjalanan Dinas dengan maksud: MAKSUD, akan dihapus.',
	register: 'Perjalanan Dinas dengan maksud: MAKSUD, akan diproses untuk pengambilan nomor dokumen.',
	unregister: 'Perjalanan Dinas dengan maksud: MAKSUD, akan diproses untuk pembatalan nomor dokumen.'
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

	const [stChecked, setStChecked] = useState(
		action === 'register' ? true : data.status === STATUS.REGISTERED
	);
	const [spdChecked, setSpdChecked] = useState(
		action === 'register'
			? data.withSpd === 1 && data.spdStatus !== STATUS.REGISTERED
			: data.withSpd === 1 && data.spdStatus === STATUS.REGISTERED
	);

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
			fillNomorSurat(data.noTemplate || data.penomoran?.template, data.noUrut, WC_NO_ST) ||
			(data.noUrut ? `#${data.noUrut}` : 'Template Buku Agenda'),
		nomorSpd:
			fillNomorSurat(data.spdNoTemplate || data.spdPenomoran?.template, data.spdNoUrut, WC_NO_SPD) ||
			(data.spdNoUrut ? `#${data.spdNoUrut}` : 'Template Buku Agenda')
	};
	const isStFirst = (data.tanggal || '') <= (data.spdTanggal || data.tanggal || '');
	const canProcessSt =
		action === 'register' ? data.status !== STATUS.REGISTERED : data.status === STATUS.REGISTERED;

	const canProcessSpd =
		data.withSpd === 1 &&
		(action === 'register'
			? data.spdStatus !== STATUS.REGISTERED
			: data.spdStatus === STATUS.REGISTERED);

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
		action === 'register'
			? data.status === STATUS.REGISTERED
			: data.status !== STATUS.REGISTERED || (data.spdStatus === STATUS.REGISTERED && !spdChecked);

	const isSpdCheckboxDisabled =
		action === 'register'
			? data.spdStatus === STATUS.REGISTERED
			: data.spdStatus !== STATUS.REGISTERED;

	const hasActiveSelection = (canProcessSt && stChecked) || (canProcessSpd && spdChecked);
	const isSubmitDisabled = isPending || !config || (action !== 'delete' && !hasActiveSelection);

	const handleAction = () => {
		startTransition(async () => {
			try {
				if (action === 'delete') {
					await deleteOnePerjalananDinas(data.id);
				} else {
					const willProcessSt =
						action === 'register'
							? stChecked && data.status !== STATUS.REGISTERED
							: stChecked && data.status === STATUS.REGISTERED;

					const willProcessSpd =
						action === 'register'
							? spdChecked && data.spdStatus !== STATUS.REGISTERED
							: spdChecked && data.spdStatus === STATUS.REGISTERED;

					let documentType: 'st' | 'spd' | undefined;
					if (willProcessSt && !willProcessSpd) {
						documentType = 'st';
					} else if (!willProcessSt && willProcessSpd) {
						documentType = 'spd';
					}

					await registerPerjalananDinas(data.id, { action, documentType });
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

				{(action === 'register' || action === 'unregister') && (
					<div className='border-border bg-muted/20 flex flex-col gap-3 rounded-lg border p-4'>
						<p className='text-foreground mb-1 text-sm font-semibold'>
							Pilih Dokumen untuk {action === 'register' ? 'Diregister' : 'Dibatalkan Registrasi'}:
						</p>

						<CheckboxField
							checked={stChecked}
							description={data.status === STATUS.REGISTERED ? 'Sudah teregister' : 'Belum teregister'}
							disabled={isStCheckboxDisabled}
							label={`Surat Tugas (ST) ${data.noUrut ? `[${nomorSt}]` : ''}`}
							onCheckedChange={handleStChange}
						/>

						{data.withSpd === 1 && (
							<CheckboxField
								checked={spdChecked}
								description={data.spdStatus === STATUS.REGISTERED ? 'Sudah teregister' : 'Belum teregister'}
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
