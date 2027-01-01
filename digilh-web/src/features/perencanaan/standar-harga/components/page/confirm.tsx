'use client';

import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useStandarHargaDetail } from '../../hooks';
import { getStandarHargaActions } from '../../service';
import { type Action, ConfirmForm } from '../form/confirm';

const CONFIRM_ACTIONS: readonly Action[] = ['delete', 'lock', 'activate', 'draft'];

const isConfirmAction = (value: string): value is Action =>
	CONFIRM_ACTIONS.includes(value as Action);

export const StandarHargaConfirmPage = ({ isModal }: { isModal?: boolean }) => {
	const { standarHargaId, action } = useParams<{ standarHargaId: string; action: string }>();
	const { data: standarHarga, isFetching } = useStandarHargaDetail(standarHargaId);
	const { user, isPending } = useSessionContext();

	const actions = getStandarHargaActions({ status: standarHarga?.status, userRole: user?.role });
	const hasAccess = isConfirmAction(action) && actions.has(action);

	if (isPending || isFetching) return <PageLoading />;

	if (!hasAccess || !standarHarga || !isConfirmAction(action)) return notFound();

	return (
		<DialogSection
			className='sm:max-w-xl'
			isAlert={action === 'delete'}
			isIntercept={isModal ?? false}
			title={TITLES[action as keyof typeof TITLES] || action}
		>
			{(onClose) => <ConfirmForm action={action} data={standarHarga} onClose={onClose} />}
		</DialogSection>
	);
};
