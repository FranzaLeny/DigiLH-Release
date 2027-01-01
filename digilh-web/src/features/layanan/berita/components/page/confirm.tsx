'use client';

import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useGetBeritaDetail } from '../../hooks';
import { getBeritaActions } from '../../service';
import { type Action, actionConfigs, ConfirmForm } from '../form/confirm';

export const BeritaConfirmPage = ({ isModal }: { isModal?: boolean }) => {
	const { beritaId, action } = useParams<{ beritaId: string; action: Action }>();

	const { data, isFetching } = useGetBeritaDetail(beritaId);
	const { user, isPending } = useSessionContext();

	if (isPending || isFetching) return <PageLoading />;

	const isValidAction = action in actionConfigs;
	const actions = getBeritaActions({ status: data?.status, userRole: user?.role });
	const hasAccess = isValidAction && actions.has(action);

	if (!data || !hasAccess) return notFound();

	const title =
		actionConfigs[action]?.title || TITLES[action as keyof typeof TITLES] || 'Konfirmasi Berita';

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
