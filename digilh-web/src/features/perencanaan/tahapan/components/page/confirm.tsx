'use client';

import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useGetTahapanDetail } from '../../hooks';
import { getTahapanActions } from '../../service';
import { type Action, ConfirmForm } from '../form/confirm';

const CONFIRM_ACTIONS: readonly Action[] = [
	'delete',
	'activate',
	'deactivate',
	'lock',
	'draft',
	'archive'
];

const isConfirmAction = (value: string): value is Action =>
	CONFIRM_ACTIONS.includes(value as Action);

export const TahapanConfirmPage = ({ isModal }: { isModal?: boolean }) => {
	const { tahapanId, action } = useParams<{ tahapanId: string; action: string }>();
	const { data: tahapan, isFetching } = useGetTahapanDetail(tahapanId);
	const { user, isPending } = useSessionContext();

	const actions = getTahapanActions({ userRole: user?.role, status: tahapan?.status });
	const hasAccess = isConfirmAction(action) && actions.has(action);

	if (isPending || isFetching) return <PageLoading />;

	if (!hasAccess || !tahapan || !isConfirmAction(action)) return notFound();

	return (
		<DialogSection
			className='sm:max-w-xl'
			isAlert={action === 'delete'}
			isIntercept={isModal ?? false}
			title={TITLES[action as keyof typeof TITLES] || action}
		>
			{(onClose) => <ConfirmForm action={action} data={tahapan} onClose={onClose} />}
		</DialogSection>
	);
};
