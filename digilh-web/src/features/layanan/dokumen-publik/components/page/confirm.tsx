'use client';

import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { useGetDokumenPublikDetail } from '../../hooks';
import { getDokumenPublikActions } from '../../service';
import { type Action, actionConfigs, ConfirmForm } from '../form/confirm';

export const DokumenPublikConfirmPage = ({ isModal }: { isModal?: boolean }) => {
	const { dokumenId, action } = useParams<{ dokumenId: string; action: Action }>();

	const { data, isFetching } = useGetDokumenPublikDetail(dokumenId);
	const { user, isPending } = useSessionContext();

	if (isPending || isFetching) return <PageLoading />;

	const isValidAction = action in actionConfigs;
	const actions = getDokumenPublikActions({ status: data?.status, userRole: user?.role });
	const hasAccess = isValidAction && actions.has(action);

	if (!data || !hasAccess) return notFound();

	return (
		<DialogSection
			isAlert={action === 'delete'}
			isIntercept={isModal ?? false}
			title='Konfirmasi Aksi Dokumen Publik'
		>
			{(onClose) => <ConfirmForm action={action} data={data} onClose={onClose} />}
		</DialogSection>
	);
};
