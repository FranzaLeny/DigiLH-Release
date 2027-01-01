'use client';

import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useGetAkunPerencanaanDetail } from '../../hooks';
import { getAkunActions } from '../../service';
import { type Action, ConfirmForm } from '../form/confirm';

const isConfirmAction = (value: string): value is Action => value === 'delete';

export const AkunConfirmPage = ({ isModal }: { isModal?: boolean }) => {
	const { akunId, action } = useParams<{ akunId: string; action: string }>();
	const { data: akun, isFetching } = useGetAkunPerencanaanDetail(akunId);
	const { user, isPending } = useSessionContext();

	const actions = getAkunActions({ userRole: user?.role });
	const hasAccess = isConfirmAction(action) && actions.has(action);

	if (isPending || isFetching) return <PageLoading />;

	if (!hasAccess || !akun || !isConfirmAction(action)) return notFound();

	return (
		<DialogSection
			className='sm:max-w-xl'
			isAlert
			isIntercept={isModal ?? false}
			title={TITLES[action as keyof typeof TITLES] || action}
		>
			{(onClose) => <ConfirmForm action={action} data={akun} onClose={onClose} />}
		</DialogSection>
	);
};
