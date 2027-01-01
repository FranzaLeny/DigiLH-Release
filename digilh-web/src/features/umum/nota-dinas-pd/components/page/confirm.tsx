'use client';

import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useGetNotaDinasPdDetail } from '../../hooks';
import { getNotaDinasPdActions } from '../../service';
import { actionConfigs, type ConfirmAction, ConfirmForm } from '../form/confirm';

export const NotaDinasPdConfirmPage = ({ isModal }: { isModal?: boolean }) => {
	const { notaDinasPdId, action } = useParams<{ notaDinasPdId: string; action: ConfirmAction }>();
	const { data, isFetching } = useGetNotaDinasPdDetail(notaDinasPdId);
	const { user, isPending } = useSessionContext();

	if (isPending || isFetching) return <PageLoading />;

	const actions = getNotaDinasPdActions({
		status: data?.status,
		userRole: user?.role,
		userId: user?.id,
		createdBy: data?.createdBy
	});

	if (!data || !(action in actionConfigs) || !actions.has(action)) return notFound();

	const title = actionConfigs[action]?.title || TITLES.confirm;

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
