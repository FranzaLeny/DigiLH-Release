'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { toast } from 'sonner';

import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { PATHNAME, QUERY_KEYS, TITLES, type UserAction } from '../../constants';
import { useSessionContext } from '../../providers/session-provider';
import { banUser, impersonateUser, removeUser, unbanUser } from '../../service';
import type { AuthUser } from '../../types';

export type Action = Exclude<UserAction, 'view' | 'edit' | 'create' | 'list' | 'set-pegawai'>;

type ActionConfigs = {
	[k in Action]: {
		title: string;
		dialogMessage: (name: string) => string;
		successMessage: string;
		errorMessage: string;
		buttonLabel: string;
	};
};

export const actionConfigs: ActionConfigs = {
	delete: {
		title: TITLES.delete,
		dialogMessage: (name) => `User ${name} akan dihapus secara permanen.`,
		successMessage: 'User berhasil dihapus',
		errorMessage: 'Terjadi kesalahan saat menghapus user',
		buttonLabel: 'Hapus'
	},
	ban: {
		title: TITLES.ban,
		dialogMessage: (name) => `User ${name} akan diblokir.`,
		successMessage: 'User berhasil diblokir',
		errorMessage: 'Terjadi kesalahan saat memblokir user',
		buttonLabel: 'Blokir'
	},
	unban: {
		title: TITLES.unban,
		dialogMessage: (name) => `Blokir user ${name} akan dibuka.`,
		successMessage: 'User berhasil dibuka blokirnya',
		errorMessage: 'Terjadi kesalahan saat membuka blokir user',
		buttonLabel: 'Buka Blokir'
	},
	impersonate: {
		title: TITLES.impersonate,
		dialogMessage: (name) => `Anda akan masuk sebagai (impersonate) user ${name}.`,
		successMessage: 'Impersonate berhasil dilakukan',
		errorMessage: 'Terjadi kesalahan saat melakukan impersonate',
		buttonLabel: 'Impersonate'
	}
};

const handleActionUser = {
	delete: (userId: string) => removeUser({ userId }),
	ban: (userId: string) => banUser({ userId }),
	unban: (userId: string) => unbanUser({ userId }),
	impersonate: (userId: string) => impersonateUser({ userId })
};

export type ConfirmFormProps = {
	data: AuthUser;
	action: Action;
	onClose?: (route?: unknown) => void;
};

export const ConfirmForm = ({ data, action, onClose }: ConfirmFormProps) => {
	const router = useRouter();
	const { invalidateQueries } = useReactQuery();

	const [isPending, startTransition] = useTransition();

	const { refetch } = useSessionContext();

	const config = actionConfigs[action];

	const refetcData = (refetchType?: 'none') =>
		invalidateQueries(QUERY_KEYS.userList(), { removeQuery: data.id, refetchType });

	const handleClose = (route?: unknown) => {
		if (onClose) return onClose(route);
		if (typeof route === 'string') {
			router.push(route);
		} else {
			router.push(PATHNAME);
		}
	};

	const handleAction = () => {
		startTransition(async () => {
			const actionFn = handleActionUser[action];
			if (typeof actionFn !== 'function') {
				toast.error('Opps!!', {
					description: config?.errorMessage || 'Terjadi kesalahan saat memproses data'
				});
				return handleClose();
			}
			await actionFn(data.id)
				.then(async (res) => {
					if (res.error) {
						toast.error('Gagal', { description: res.error.message });
						return handleClose();
					} else {
						toast.success('Berhasil', {
							description: config?.successMessage || 'Aksi berhasil dilakukan'
						});
						if (action === 'impersonate') {
							handleClose('/dashboard');
							await new Promise((resolve) => setTimeout(resolve, 100));
							await refetcData('none');
							refetch();
						} else {
							handleClose();
							await refetcData();
						}
					}
				})
				.catch(() => {
					toast.error('Opps!!', {
						description: config?.errorMessage || 'Terjadi kesalahan saat memproses data'
					});
				});
		});
	};

	return (
		<>
			<LoadingOverlay isLoading={isPending}>{config?.title || 'Memproses'}...</LoadingOverlay>
			<div className='flex grow flex-col gap-3 overflow-y-auto px-6 py-2'>
				<p>{config?.dialogMessage(data?.name || '')}</p>
				<p className='font-bold'>Apakah Anda Yakin?</p>
			</div>
			<div className='flex items-center justify-end gap-2 px-6 pb-6'>
				<Button disabled={isPending} onClick={() => handleClose()} variant='destructive'>
					Kembali
				</Button>
				<Button disabled={isPending || !config} onClick={handleAction}>
					YA, {config?.buttonLabel.toUpperCase()}
				</Button>
			</div>
		</>
	);
};
