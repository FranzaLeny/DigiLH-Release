'use client';

import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useGetPerjalananDinasDetail } from '../../hooks';
import { getPerjalananDinasActions } from '../../service';
import { type Action, actionConfigs, ConfirmForm } from '../form/confirm';

export const PerjalananDinasConfirmPage = ({ isModal }: { isModal?: boolean }) => {
	const { perjalananDinasId: id, action } = useParams<{
		perjalananDinasId: string;
		action: Action;
	}>();
	const { data, isFetching } = useGetPerjalananDinasDetail(id);
	const { user, isPending } = useSessionContext();

	if (isPending || isFetching) return <PageLoading />;

	const actions = getPerjalananDinasActions({
		status: data?.status,
		userRole: user?.role,
		withSpd: data?.withSpd,
		spdStatus: data?.spdStatus,
		userId: user?.id,
		createdBy: data?.createdBy
	});

	const hasAccess = action in actionConfigs && actions.has(action);
	if (!data || !hasAccess) return notFound();

	const title =
		actionConfigs[action]?.title ||
		TITLES[action as keyof typeof TITLES] ||
		'Konfirmasi Perjalanan Dinas';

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
