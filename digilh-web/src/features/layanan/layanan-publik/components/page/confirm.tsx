'use client';

import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { useGetLayananPublikDetail } from '../../hooks';
import { getLayananPublikActions } from '../../service';
import { type Action, actionConfigs, ConfirmForm } from '../form/confirm';

export const LayananPublikConfirmPage = ({ isModal }: { isModal?: boolean }) => {
	const { layananPublikId, action } = useParams<{ layananPublikId: string; action: Action }>();

	const { data, isFetching } = useGetLayananPublikDetail(layananPublikId);
	const { user, isPending } = useSessionContext();

	if (isPending || isFetching) return <PageLoading />;

	const isValidAction = action in actionConfigs;
	const actions = getLayananPublikActions({ status: data?.status, userRole: user?.role });
	const hasAccess = isValidAction && actions.has(action);

	if (!data || !hasAccess) return notFound();

	return (
		<DialogSection
			isAlert={action === 'delete'}
			isIntercept={isModal ?? false}
			title='Konfirmasi Aksi'
		>
			{(onClose) => <ConfirmForm action={action} data={data} onClose={onClose} />}
		</DialogSection>
	);
};
