'use client';

import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useGetKinerjaDetail } from '../../hooks';
import { getKinerjaActions } from '../../service';
import { type Action, actionConfigs, ConfirmForm } from '../form/confirm';

export const KinerjaConfirmPage = ({ isModal }: { isModal?: boolean }) => {
	const { kinerjaId, action } = useParams<{ kinerjaId: string; action: Action }>();

	const { data, isFetching } = useGetKinerjaDetail(kinerjaId);
	const { user, isPending } = useSessionContext();

	if (isPending || isFetching) return <PageLoading />;

	const isValidAction = action in actionConfigs;
	const actions = getKinerjaActions({ status: data?.status, userRole: user?.role });
	const hasAccess = isValidAction && actions.has(action);

	if (!data || !hasAccess) return notFound();

	const title =
		actionConfigs[action]?.title || TITLES[action as keyof typeof TITLES] || 'Konfirmasi Kinerja';

	return (
		<DialogSection
			className='sm:max-w-lg'
			isAlert={action === 'delete'}
			isIntercept={isModal ?? false}
			title={title}
		>
			{(onClose) => <ConfirmForm action={action} data={data} onClose={onClose} />}
		</DialogSection>
	);
};
