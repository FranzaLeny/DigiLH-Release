'use client';

import dynamic from 'next/dynamic';
import { notFound } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { getSubOrganisasiActions } from '../../service';
import { SubOrganisasiUpsertForm } from '../form/sub-organisasi-upsert-form';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

const title = TITLES.subOrganisasiCreate;

export const SubOrganisasiCreatePage = ({ isModal }: { isModal?: boolean }) => {
	const { user, isPending } = useSessionContext();

	if (isPending) return <PageLoading />;

	const actions = getSubOrganisasiActions({ userRole: user?.role });
	if (!actions.has('create')) return notFound();

	if (isModal) {
		return (
			<DialogSection title={title}>
				{(onClose) => <SubOrganisasiUpsertForm onClose={onClose} />}
			</DialogSection>
		);
	}

	return (
		<FormSection title={title}>
			<SubOrganisasiUpsertForm />
		</FormSection>
	);
};
