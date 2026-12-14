'use client';

import dynamic from 'next/dynamic';
import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useLabParameterDetail } from '../../hooks';
import { getLabParameterActions } from '../../service';
import { BakuMutuUpsertForm } from '../form/baku-mutu-upsert';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

export const LabBakuMutuCreatePage = ({ isModal }: { isModal?: boolean }) => {
	const { parameterId } = useParams<{ parameterId: string }>();
	const { data: parameter, isFetching } = useLabParameterDetail(parameterId);
	const { user, isPending } = useSessionContext();

	const actions = getLabParameterActions({ status: parameter?.status, userRole: user?.role });
	const hasAccess = actions.has('create') || actions.has('edit');

	if (isPending || isFetching) return <PageLoading />;

	if (!hasAccess || !parameter) return notFound();

	const title = TITLES.createBakuMutu;

	if (isModal) {
		return (
			<DialogSection title={title}>
				{(onClose) => <BakuMutuUpsertForm onClose={onClose} parameter={parameter} />}
			</DialogSection>
		);
	}
	return (
		<FormSection title={title}>
			<BakuMutuUpsertForm parameter={parameter} />
		</FormSection>
	);
};
