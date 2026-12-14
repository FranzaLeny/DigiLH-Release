'use client';

import dynamic from 'next/dynamic';
import { notFound } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { getLabTitikPantauActions } from '../../service';
import { UpsertForm } from '../form/upsert';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

export const LabTitikPantauCreatePage = ({ isModal }: { isModal?: boolean }) => {
	const { user, isPending } = useSessionContext();

	const actions = getLabTitikPantauActions({ userRole: user?.role });
	const hasAccess = actions.has('create');

	if (isPending) return <PageLoading />;

	if (!hasAccess) return notFound();

	const title = TITLES.create;

	if (isModal) {
		return (
			<DialogSection title={title}>{(onClose) => <UpsertForm onClose={onClose} />}</DialogSection>
		);
	}
	return (
		<FormSection title={title}>
			<UpsertForm />
		</FormSection>
	);
};
