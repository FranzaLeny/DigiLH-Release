'use client';

import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { usePengujianDetail } from '../../hooks';
import { getPengujianActions } from '../../service';
import { type Action, ConfirmForm } from '../form/confirm';

const CONFIRM_ACTIONS: readonly Action[] = ['delete', 'register-number', 'revoke-register-number'];

const isConfirmAction = (value: string): value is Action =>
	CONFIRM_ACTIONS.includes(value as Action);

export const PengujianConfirmPage = ({ isModal }: { isModal?: boolean }) => {
	const { user, isPending } = useSessionContext();
	const { labPengujianId, action } = useParams<{ labPengujianId: string; action: string }>();

	const { data, isLoading } = usePengujianDetail(labPengujianId, {
		enabled: Boolean(labPengujianId)
	});

	if (isPending || isLoading) return <PageLoading />;

	if (!data || !isConfirmAction(action)) return notFound();

	const actions = getPengujianActions({ status: data.status, userRole: user?.role });
	const hasAccess = actions.has(action);

	if (!hasAccess) return notFound();

	const title = TITLES[action as keyof typeof TITLES] || 'Konfirmasi LHU';

	return (
		<DialogSection
			className='sm:max-w-xl'
			isAlert={action === 'delete'}
			isIntercept={isModal ?? false}
			title={title}
		>
			{(onClose) => <ConfirmForm action={action} data={data} onClose={onClose} />}
		</DialogSection>
	);
};
