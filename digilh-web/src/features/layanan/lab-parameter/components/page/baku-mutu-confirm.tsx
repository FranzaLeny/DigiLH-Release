'use client';

import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useLabParameterDetail } from '../../hooks';
import { getLabParameterActions } from '../../service';
import { BakuMutuConfirmForm } from '../form/baku-mutu-confirm';
import type { Action } from '../form/confirm';

const BAKU_MUTU_TITLES: Record<Action, string> = {
	delete: TITLES.deleteBakuMutu,
	activate: TITLES.activateBakuMutu,
	deactivate: TITLES.deactivateBakuMutu
};

export const LabBakuMutuConfirmPage = ({ isModal }: { isModal?: boolean }) => {
	const { parameterId, bakuMutuId, action } = useParams<{
		parameterId: string;
		bakuMutuId: string;
		action: Action;
	}>();
	const { data: parameter, isFetching } = useLabParameterDetail(parameterId);
	const { user, isPending } = useSessionContext();

	if (isPending || isFetching) return <PageLoading />;

	const isConfirmAction = action === 'delete' || action === 'activate' || action === 'deactivate';
	const bakuMutu = parameter?.bakuMutu?.find((item) => item.id === bakuMutuId);
	const actions = getLabParameterActions({ status: bakuMutu?.status, userRole: user?.role });
	const hasAccess = isConfirmAction && actions.has(action);
	if (!hasAccess || !parameter || !bakuMutu) {
		return notFound();
	}

	return (
		<DialogSection
			className='sm:max-w-xl'
			isAlert={action === 'delete'}
			isIntercept={isModal ?? false}
			title={BAKU_MUTU_TITLES[action] || action}
		>
			{(onClose) => (
				<BakuMutuConfirmForm action={action} data={bakuMutu} onClose={onClose} parameter={parameter} />
			)}
		</DialogSection>
	);
};
