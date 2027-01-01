'use client';

import { notFound, useParams, useRouter } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { useGetPresensiLogDetail } from '../../hooks';
import { getPresensiLogActions } from '../../service';
import { type Action, actionConfigs, ConfirmForm } from '../form/confirm';

export const PresensiLogConfirmPage = ({
	isModal,
	onClose
}: {
	isModal?: boolean;
	onClose?: () => void;
}) => {
	const { presensiLogId, action } = useParams<{ presensiLogId: string; action: Action }>();
	const { back } = useRouter();
	const { user, isPending } = useSessionContext();
	const { data, isFetching } = useGetPresensiLogDetail(presensiLogId);

	if (isPending || isFetching) return <PageLoading />;

	const actions = getPresensiLogActions({ userRole: user?.role, status: data?.status });
	if (!data || (action !== 'delete' && action !== 'revokeVerification') || !actions.has(action))
		return notFound();

	const title = actionConfigs[action]?.title || 'Konfirmasi Log Presensi';

	return (
		<DialogSection
			className='sm:max-w-lg'
			isAlert={action === 'delete'}
			isIntercept={isModal ?? false}
			title={title}
		>
			{(dialogClose) => (
				<ConfirmForm action={action} data={data} onClose={onClose ?? dialogClose ?? (() => back())} />
			)}
		</DialogSection>
	);
};
export default PresensiLogConfirmPage;
