'use client';

import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useGetSuratKeluarDetail } from '../../hooks';
import { getSuratKeluarActions } from '../../service';
import { type Action, actionConfigs, ConfirmForm } from '../form/confirm';

export const SuratKeluarConfirmPage = ({ isModal }: { isModal?: boolean }) => {
	const { suratKeluarId, action } = useParams<{ suratKeluarId: string; action: Action }>();

	const { user, isPending } = useSessionContext();
	const { data, isFetching } = useGetSuratKeluarDetail(suratKeluarId);

	if (isPending || isFetching) return <PageLoading />;
	const actions = getSuratKeluarActions({ status: data?.status, userRole: user?.role });

	const hasAccess = action in actionConfigs && actions.has(action);

	if (!data || !hasAccess) return notFound();

	const title =
		actionConfigs[action]?.title ||
		TITLES[action as keyof typeof TITLES] ||
		'Konfirmasi Surat Keluar';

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
