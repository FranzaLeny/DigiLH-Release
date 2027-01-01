'use client';

import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useGetKopSuratDetail } from '../../hooks';
import { getKopSuratActions } from '../../service';
import { type Action, actionConfigs, ConfirmForm } from '../form/confirm';

export const KopSuratConfirmPage = ({ isModal }: { isModal?: boolean }) => {
	const { kopSuratId, action } = useParams<{ kopSuratId: string; action: Action }>();
	const { data, isFetching } = useGetKopSuratDetail({ id: kopSuratId });
	const { user, isPending } = useSessionContext();

	if (isPending || isFetching) return <PageLoading />;

	const actions = getKopSuratActions({
		status: data?.status,
		userRole: user?.role,
		isDefault: data?.isDefault
	});
	const hasAccess = action in actionConfigs && actions.has(action);

	if (!data || !hasAccess) return notFound();

	const title =
		actionConfigs[action]?.title || TITLES[action as keyof typeof TITLES] || 'Konfirmasi Kop Surat';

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
