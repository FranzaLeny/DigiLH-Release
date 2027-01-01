'use client';

import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useGetRkaSubGiatDetail } from '../../hooks';
import { getRkaSubGiatActions } from '../../service';
import { type Action, ConfirmForm } from '../form/confirm';

export const RkaSubGiatConfirmPage = ({ isModal }: { isModal?: boolean }) => {
	const { action, rkaSubGiatId } = useParams<{ rkaSubGiatId: string; action: Action }>();
	const { data: detail, isFetching } = useGetRkaSubGiatDetail(rkaSubGiatId);
	const { user, isPending } = useSessionContext();

	const actions = getRkaSubGiatActions({
		kunciBl: detail?.kunciBl,
		kunciBlRinci: detail?.kunciBlRinci,
		userRole: user?.role
	});
	const hasAccess = actions.has(action);

	if (isPending || isFetching) return <PageLoading />;

	if (!hasAccess || !detail) return notFound();

	return (
		<DialogSection
			className='sm:max-w-xl'
			isAlert={action === 'delete'}
			isIntercept={isModal ?? false}
			title={TITLES[action as keyof typeof TITLES] || action}
		>
			{(onClose) => <ConfirmForm action={action} data={detail} onClose={onClose} />}
		</DialogSection>
	);
};
