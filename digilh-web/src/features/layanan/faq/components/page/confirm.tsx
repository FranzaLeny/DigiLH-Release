'use client';

import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useGetFaqDetail } from '../../hooks';
import { getFaqActions } from '../../service';
import { type Action, actionConfigs, ConfirmForm } from '../form/confirm';

export const FaqConfirmPage = ({ isModal }: { isModal?: boolean }) => {
	const { faqId, action } = useParams<{ faqId: string; action: Action }>();

	const { data, isFetching } = useGetFaqDetail(faqId);
	const { user, isPending } = useSessionContext();

	if (isPending || isFetching) return <PageLoading />;

	const isValidAction = action in actionConfigs;
	const actions = getFaqActions({ status: data?.status, userRole: user?.role });
	const hasAccess = isValidAction && actions.has(action);

	if (!data || !hasAccess) return notFound();

	const title =
		actionConfigs[action]?.title || TITLES[action as keyof typeof TITLES] || 'Konfirmasi Aksi FAQ';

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
