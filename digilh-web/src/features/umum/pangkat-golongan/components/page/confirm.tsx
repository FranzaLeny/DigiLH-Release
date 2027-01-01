'use client';

import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useGetPangkatGolonganDetail } from '../../hooks';
import { getPangkatGolonganActions } from '../../service';
import { type Action, actionConfigs, ConfirmForm } from '../form/confirm';

export const PangkatGolonganConfirmPage = ({ isModal }: { isModal?: boolean }) => {
	const { kode, action } = useParams<{ kode: string; action: Action }>();
	const { data, isFetching } = useGetPangkatGolonganDetail(kode);
	const { user, isPending } = useSessionContext();

	if (isPending || isFetching) return <PageLoading />;

	const actions = getPangkatGolonganActions({ status: data?.status, userRole: user?.role });

	const hasAccess = action in actionConfigs && actions.has(action);

	if (!data || !hasAccess) return notFound();

	const title =
		actionConfigs[action]?.title ||
		TITLES[action as keyof typeof TITLES] ||
		'Konfirmasi Pangkat Golongan';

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
