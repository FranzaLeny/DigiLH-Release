'use client';

import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useGetRkaJadwalActive, useGetRkaJadwalDetail } from '../../hooks';
import { getRkaJadwalActions } from '../../service';
import { type Action, ConfirmForm } from '../form/confirm';

export const RkaJadwalConfirmPage = ({ isModal }: { isModal?: boolean }) => {
	const { rkaJadwalId, action } = useParams<{ rkaJadwalId: string; action: Action }>();
	const { data: rkaJadwal, isFetching } = useGetRkaJadwalDetail(rkaJadwalId);
	const { user, isPending } = useSessionContext();

	const actions = getRkaJadwalActions({ status: rkaJadwal?.status, userRole: user?.role });
	const hasAccess = actions.has(action);

	const { data: rkaJadwalActive, isFetching: isFetchingRkaJadwalActive } = useGetRkaJadwalActive(
		{ tahun: rkaJadwal?.tahun, isSipd: rkaJadwal?.isSipd },
		{ enabled: !!rkaJadwal && action === 'activate' }
	);

	if (isPending || isFetching || (action === 'activate' && isFetchingRkaJadwalActive))
		return <PageLoading />;

	if (!hasAccess || !rkaJadwal) return notFound();

	return (
		<DialogSection
			className='sm:max-w-xl'
			isAlert={action === 'delete'}
			isIntercept={isModal ?? false}
			title={TITLES[action as keyof typeof TITLES] || action}
		>
			{(onClose) => (
				<ConfirmForm
					action={action}
					data={rkaJadwal}
					onClose={onClose}
					rkaJadwalActiveId={rkaJadwalActive?.id}
				/>
			)}
		</DialogSection>
	);
};
