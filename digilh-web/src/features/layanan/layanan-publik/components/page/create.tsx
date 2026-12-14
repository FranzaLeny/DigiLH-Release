'use client';

import dynamic from 'next/dynamic';
import { notFound } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { getLayananPublikActions } from '../../service';
import { UpsertForm } from '../form/upsert';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

const title = TITLES.create;

export const LayananPublikCreatePage = ({ isModal }: { isModal?: boolean }) => {
	const { user, isPending } = useSessionContext();

	if (isPending) return <PageLoading />;

	const actions = getLayananPublikActions({ userRole: user?.role });
	const hasAccess = actions.has('create');

	if (!hasAccess) return notFound();

	if (isModal) {
		return (
			<DialogSection className='sm:max-w-4xl' title={title}>
				{(onClose) => <UpsertForm onClose={onClose} />}
			</DialogSection>
		);
	}
	return (
		<FormSection title={title}>
			<UpsertForm />
		</FormSection>
	);
};
