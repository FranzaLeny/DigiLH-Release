'use client';

import { notFound, useParams, useRouter } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { useGetPresensiPengaturanDetail } from '../../hooks';
import { getPresensiPengaturanActions } from '../../service';
import {
	actionConfigs,
	PengaturanConfirmForm,
	type SettingsConfirmAction
} from '../form/pengaturan-confirm';

export const PresensiPengaturanConfirmPage = ({
	isModal,
	onClose
}: {
	isModal?: boolean;
	onClose?: () => void;
}) => {
	const { pengaturanId, action } = useParams<{
		pengaturanId: string;
		action: SettingsConfirmAction;
	}>();
	const { back } = useRouter();
	const { user, isPending } = useSessionContext();
	const { data, isFetching } = useGetPresensiPengaturanDetail(pengaturanId);

	if (isPending || isFetching) return <PageLoading />;

	const actions = getPresensiPengaturanActions({ userRole: user?.role, status: data?.status });
	const actionMap = {
		activate: 'activateSettings',
		deactivate: 'deactivateSettings',
		draft: 'draftSettings',
		delete: 'delete'
	} as const;
	const requiredAction = actionMap[action];
	if (!data || !requiredAction || !actions.has(requiredAction)) return notFound();

	const title = actionConfigs[action]?.title || 'Konfirmasi Pengaturan Presensi';

	return (
		<DialogSection
			className='sm:max-w-lg'
			isAlert={action === 'delete'}
			isIntercept={isModal ?? false}
			title={title}
		>
			{(dialogClose) => (
				<PengaturanConfirmForm
					action={action}
					data={data}
					onClose={onClose ?? dialogClose ?? (() => back())}
				/>
			)}
		</DialogSection>
	);
};

export default PresensiPengaturanConfirmPage;
