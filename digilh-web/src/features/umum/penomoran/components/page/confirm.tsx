'use client';

import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useGetPenomoranDetail } from '../../hooks';
import { getPenomoranActions } from '../../service';
import { type Action, actionConfigs, ConfirmForm } from '../form/confirm';

export const PenomoranConfirmPage = ({ isModal }: { isModal?: boolean }) => {
	const { penomoranId, penomoranAction } = useParams<{
		penomoranId: string;
		penomoranAction: Action;
	}>();

	const { data, isFetching } = useGetPenomoranDetail(penomoranId);
	const { user, isPending } = useSessionContext();

	if (isPending || isFetching) return <PageLoading />;
	const actions = getPenomoranActions({ status: data?.status, userRole: user?.role });
	const hasAccess = penomoranAction in actionConfigs && actions.has(penomoranAction);

	if (!data || !hasAccess) return notFound();

	const title =
		actionConfigs[penomoranAction]?.title ||
		TITLES[penomoranAction as keyof typeof TITLES] ||
		'Konfirmasi Penomoran';

	return (
		<DialogSection
			className='sm:max-w-lg'
			isAlert={penomoranAction === 'delete'}
			isIntercept={isModal ?? false}
			title={title}
		>
			{(onClose) => <ConfirmForm action={penomoranAction} data={data} onClose={onClose} />}
		</DialogSection>
	);
};
