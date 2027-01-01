'use client';

import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useLabParameterDetail } from '../../hooks';
import { getLabParameterActions } from '../../service';
import { type Action, ConfirmForm } from '../form/confirm';

export const LabParameterConfirmPage = ({ isModal }: { isModal?: boolean }) => {
	const { parameterId, action } = useParams<{ parameterId: string; action: Action }>();
	const { data: parameter, isFetching } = useLabParameterDetail(parameterId);
	const { user, isPending } = useSessionContext();

	if (isPending || isFetching) return <PageLoading />;

	const isConfirmAction = action === 'delete' || action === 'activate' || action === 'deactivate';
	const actions = getLabParameterActions({ status: parameter?.status, userRole: user?.role });
	const hasAccess = isConfirmAction && actions.has(action);

	if (!hasAccess || !parameter) return notFound();

	return (
		<DialogSection
			className='sm:max-w-xl'
			isAlert={action === 'delete'}
			isIntercept={isModal ?? false}
			title={TITLES[action as keyof typeof TITLES] || action}
		>
			{(onClose) => <ConfirmForm action={action} data={parameter} onClose={onClose} />}
		</DialogSection>
	);
};
