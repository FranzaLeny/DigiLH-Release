'use client';

import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useGetSkpdDetail } from '../../hooks';
import { getSkpdActions } from '../../service';
import { type Action, actionConfigs, ConfirmForm } from '../form/confirm';

export const SkpdConfirmPage = ({ isModal }: { isModal?: boolean }) => {
	const { skpdId, skpdAction } = useParams<{ skpdId: string; skpdAction: Action }>();

	const { data, isFetching } = useGetSkpdDetail(skpdId);
	const { user, isPending } = useSessionContext();

	if (isPending || isFetching) return <PageLoading />;
	const actions = getSkpdActions({
		status: data?.status,
		userRole: user?.role,
		isDefault: data?.isDefault
	});
	const hasAccess = skpdAction in actionConfigs && actions.has(skpdAction);

	if (!data || !hasAccess) return notFound();

	const title =
		actionConfigs[skpdAction]?.title ||
		TITLES[skpdAction as keyof typeof TITLES] ||
		'Konfirmasi SKPD';

	return (
		<DialogSection
			className='sm:max-w-lg'
			isAlert={skpdAction === 'delete'}
			isIntercept={isModal ?? false}
			title={title}
		>
			{(onClose) => <ConfirmForm action={skpdAction} data={data} onClose={onClose} />}
		</DialogSection>
	);
};
