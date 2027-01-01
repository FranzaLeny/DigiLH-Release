'use client';

import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useLabTitikPantauDetail } from '../../hooks';
import { getLabTitikPantauActions } from '../../service';
import { type Action, ConfirmForm } from '../form/confirm';

export const LabTitikPantauConfirmPage = ({ isModal }: { isModal?: boolean }) => {
	const { titikPantauId, action } = useParams<{ titikPantauId: string; action: Action }>();
	const { data: titikPantau, isFetching } = useLabTitikPantauDetail(titikPantauId);
	const { user, isPending } = useSessionContext();

	if (isPending || isFetching) return <PageLoading />;

	const isConfirmAction = action === 'delete' || action === 'activate' || action === 'deactivate';
	const actions = getLabTitikPantauActions({ status: titikPantau?.status, userRole: user?.role });
	const hasAccess = isConfirmAction && actions.has(action);

	if (!hasAccess || !titikPantau) return notFound();

	return (
		<DialogSection
			className='sm:max-w-xl'
			isAlert={action === 'delete'}
			isIntercept={isModal ?? false}
			title={TITLES[action as keyof typeof TITLES] || action}
		>
			{(onClose) => <ConfirmForm action={action} data={titikPantau} onClose={onClose} />}
		</DialogSection>
	);
};
