'use client';

import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useGetSubOrganisasiDetail } from '../../hooks';
import { getSubOrganisasiActions } from '../../service';
import { type Action, SubOrganisasiConfirmForm } from '../form/sub-organisasi-confirm-form';

export const SubOrganisasiConfirmPage = ({
	isModal,
	onClose
}: {
	isModal?: boolean;
	onClose?: () => void;
}) => {
	const { subOrganisasiId, action } = useParams<{ subOrganisasiId: string; action: Action }>();

	const { user, isPending } = useSessionContext();
	const { data, isFetching } = useGetSubOrganisasiDetail(subOrganisasiId);

	if (isPending || isFetching) return <PageLoading />;

	const actions = getSubOrganisasiActions({ userRole: user?.role });
	if (action !== 'delete' || !actions.has(action) || !data) return notFound();

	return (
		<DialogSection
			className='sm:max-w-lg'
			isAlert
			isIntercept={isModal ?? false}
			title={TITLES.subOrganisasiDelete}
		>
			{(dialogClose) => <SubOrganisasiConfirmForm data={data} onClose={onClose ?? dialogClose} />}
		</DialogSection>
	);
};
