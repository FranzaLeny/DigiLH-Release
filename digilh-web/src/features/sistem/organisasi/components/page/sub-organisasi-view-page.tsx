'use client';

import dynamic from 'next/dynamic';
import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useGetSubOrganisasiDetail } from '../../hooks';
import { getSubOrganisasiActions } from '../../service';
import { SubOrganisasiViewContent } from '../form/sub-organisasi-view-form';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

const title = TITLES.subOrganisasiDetail;

export const SubOrganisasiViewPage = ({ isModal }: { isModal?: boolean }) => {
	const { subOrganisasiId } = useParams<{ subOrganisasiId: string }>();
	const { user, isPending } = useSessionContext();
	const { data, isFetching } = useGetSubOrganisasiDetail(subOrganisasiId);

	if (isPending || isFetching) return <PageLoading />;

	const actions = getSubOrganisasiActions({ userRole: user?.role });
	if (!actions.has('view') || !data) return notFound();

	if (isModal) {
		return (
			<DialogSection title={title}>
				{(onClose) => <SubOrganisasiViewContent data={data} onClose={onClose} />}
			</DialogSection>
		);
	}

	return (
		<FormSection title={title}>
			<SubOrganisasiViewContent data={data} />
		</FormSection>
	);
};
