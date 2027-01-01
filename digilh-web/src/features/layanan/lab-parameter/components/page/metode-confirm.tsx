'use client';

import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useLabParameterDetail } from '../../hooks';
import { getLabParameterActions } from '../../service';
import type { Action } from '../form/confirm';
import { MetodeConfirmForm } from '../form/metode-confirm';

const METODE_TITLES: Record<Action, string> = {
	delete: TITLES.deleteMetode,
	activate: TITLES.activateMetode,
	deactivate: TITLES.deactivateMetode
};

export const LabMetodeConfirmPage = ({ isModal }: { isModal?: boolean }) => {
	const { parameterId, metodeId, action } = useParams<{
		parameterId: string;
		metodeId: string;
		action: Action;
	}>();
	const { data: parameter, isFetching } = useLabParameterDetail(parameterId);
	const { user, isPending } = useSessionContext();

	if (isPending || isFetching) return <PageLoading />;

	const isConfirmAction = action === 'delete' || action === 'activate' || action === 'deactivate';
	const metode = parameter?.metode?.find((item) => item.id === metodeId);
	const actions = getLabParameterActions({ status: metode?.status, userRole: user?.role });
	const hasAccess = isConfirmAction && actions.has(action);
	if (!hasAccess || !parameter || !metode) {
		return notFound();
	}

	return (
		<DialogSection
			className='sm:max-w-xl'
			isAlert={action === 'delete'}
			isIntercept={isModal ?? false}
			title={METODE_TITLES[action] || action}
		>
			{(onClose) => (
				<MetodeConfirmForm action={action} data={metode} onClose={onClose} parameter={parameter} />
			)}
		</DialogSection>
	);
};
