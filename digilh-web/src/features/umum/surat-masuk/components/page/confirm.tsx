'use client';

import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useGetSuratMasukDetail } from '../../hooks';
import { getSuratMasukActions } from '../../service';
import { type Action, actionConfigs, ConfirmForm } from '../form/confirm';

export const SuratMasukConfirmPage = ({ isModal }: { isModal?: boolean }) => {
	const { suratMasukId, action } = useParams<{ suratMasukId: string; action: Action }>();
	const { user, isPending } = useSessionContext();
	const { data, isFetching } = useGetSuratMasukDetail(suratMasukId);

	if (isPending || isFetching) return <PageLoading />;

	const actions = getSuratMasukActions({ status: data?.status, userRole: user?.role });
	const hasAccess = action in actionConfigs && actions.has(action);

	if (!data || !hasAccess) return notFound();

	const title =
		actionConfigs[action]?.title || TITLES[action as keyof typeof TITLES] || TITLES.confirm;

	return (
		<DialogSection
			className='sm:max-w-md'
			isAlert={action === 'delete'}
			isIntercept={isModal ?? false}
			title={title}
		>
			{(onClose) => <ConfirmForm action={action} data={data} onClose={onClose} />}
		</DialogSection>
	);
};
