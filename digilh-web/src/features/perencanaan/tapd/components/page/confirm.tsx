'use client';

import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useGetTapdDetail } from '../../hooks';
import { getTapdActions } from '../../service';
import { type Action, ConfirmForm } from '../form/confirm';

const CONFIRM_ACTIONS: readonly Action[] = ['delete', 'activate', 'lock', 'draft'];

const isConfirmAction = (value: string): value is Action =>
	CONFIRM_ACTIONS.includes(value as Action);

export const TapdConfirmPage = ({ isModal }: { isModal?: boolean }) => {
	const { tapdId, action } = useParams<{ tapdId: string; action: string }>();
	const { data: tapd, isFetching } = useGetTapdDetail(tapdId);
	const { user, isPending } = useSessionContext();

	const actions = getTapdActions({ userRole: user?.role, status: tapd?.status });
	const hasAccess = isConfirmAction(action) && actions.has(action);

	if (isPending || isFetching) return <PageLoading />;

	if (!hasAccess || !tapd || !isConfirmAction(action)) return notFound();

	return (
		<DialogSection
			className='sm:max-w-xl'
			isAlert={action === 'delete'}
			isIntercept={isModal ?? false}
			title={TITLES[action as keyof typeof TITLES] || action}
		>
			{(onClose) => <ConfirmForm action={action} data={tapd} onClose={onClose} />}
		</DialogSection>
	);
};
