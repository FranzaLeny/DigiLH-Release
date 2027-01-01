'use client';

import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useSumberDanaDetail } from '../../hooks';
import { getSumberDanaActions } from '../../service';
import { type Action, ConfirmForm } from '../form/confirm';

const CONFIRM_ACTIONS: readonly Action[] = ['delete', 'lock', 'activate', 'draft'];

const isConfirmAction = (value: string): value is Action =>
	CONFIRM_ACTIONS.includes(value as Action);

export const SumberDanaConfirmPage = ({ isModal }: { isModal?: boolean }) => {
	const { sumberDanaId, action } = useParams<{ sumberDanaId: string; action: string }>();
	const { data: sumberDana, isFetching } = useSumberDanaDetail(sumberDanaId);
	const { user, isPending } = useSessionContext();

	const actions = getSumberDanaActions({ userRole: user?.role, status: sumberDana?.status });
	const hasAccess = isConfirmAction(action) && actions.has(action);

	if (isPending || isFetching) return <PageLoading />;

	if (!hasAccess || !sumberDana || !isConfirmAction(action)) return notFound();

	return (
		<DialogSection
			className='sm:max-w-xl'
			isAlert={action === 'delete'}
			isIntercept={isModal ?? false}
			title={TITLES[action as keyof typeof TITLES] || action}
		>
			{(onClose) => <ConfirmForm action={action} data={sumberDana} onClose={onClose} />}
		</DialogSection>
	);
};
