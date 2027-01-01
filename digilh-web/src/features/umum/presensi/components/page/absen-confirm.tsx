'use client';

import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { useGetPresensiAbsenDetail } from '../../hooks';
import { getPresensiAbsenActions } from '../../service';
import { type AbsenConfirmAction, AbsenConfirmForm, actionConfigs } from '../form/absen-confirm';

export const PresensiAbsenConfirmPage = ({
	isModal,
	onClose
}: {
	isModal?: boolean;
	onClose?: () => void;
}) => {
	const { absenId, action } = useParams<{ absenId: string; action: AbsenConfirmAction }>();
	const { user, isPending } = useSessionContext();

	const { data: absenData, isFetching } = useGetPresensiAbsenDetail(absenId);

	const actions = getPresensiAbsenActions({ userRole: user?.role, status: absenData?.status });
	const hasAccess = action in actionConfigs && actions.has(action);

	if (isPending || isFetching) {
		return <PageLoading />;
	}

	if (!absenData || !hasAccess) {
		return notFound();
	}

	const title = actionConfigs[action]?.title || 'Konfirmasi Pengajuan Absen';

	return (
		<DialogSection
			className='sm:max-w-lg'
			isAlert={action === 'delete'}
			isIntercept={isModal ?? false}
			title={title}
		>
			{(dialogClose) => (
				<AbsenConfirmForm action={action} data={absenData} onClose={onClose ?? dialogClose} />
			)}
		</DialogSection>
	);
};

export default PresensiAbsenConfirmPage;
