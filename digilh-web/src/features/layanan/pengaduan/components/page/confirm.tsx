'use client';

import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useGetPengaduanDetail } from '../../hooks';
import { getPengaduanActions } from '../../service';
import { type Action, actionConfigs, ConfirmForm } from '../form/confirm';

export const PengaduanConfirmPage = ({ isModal }: { isModal?: boolean }) => {
	const { pengaduanId, action } = useParams<{ pengaduanId: string; action: Action }>();
	const { data, isFetching } = useGetPengaduanDetail(pengaduanId);
	const { user, isPending } = useSessionContext();

	if (isFetching || isPending) return <PageLoading />;

	const isValidAction = action in actionConfigs;
	const actions = getPengaduanActions({ status: data?.status, userRole: user?.role });
	const hasAccess = isValidAction && actions.has(action);

	if (!data || !hasAccess) {
		return notFound();
	}

	const title =
		actionConfigs[action]?.title || TITLES[action as keyof typeof TITLES] || 'Konfirmasi Pengaduan';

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
