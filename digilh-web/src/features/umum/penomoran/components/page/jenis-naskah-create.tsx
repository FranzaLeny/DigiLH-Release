'use client';

import dynamic from 'next/dynamic';
import { notFound } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { JENIS_NASKAH_TITLES } from '../../constants';
import { getJenisNaskahActions } from '../../service';
import { JenisNaskahCreateForm } from '../form/jenis-naskah-create';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

const title = JENIS_NASKAH_TITLES.create;

export const JenisNaskahCreatePage = ({ isModal }: { isModal?: boolean }) => {
	const { user, isPending } = useSessionContext();

	if (isPending) return <PageLoading />;

	const actions = getJenisNaskahActions({ userRole: user?.role });
	const hasAccess = actions.has('create');

	if (!hasAccess) return notFound();

	if (isModal) {
		return (
			<DialogSection title={title}>
				{(onClose) => <JenisNaskahCreateForm onClose={onClose} />}
			</DialogSection>
		);
	}
	return (
		<FormSection title={title}>
			<JenisNaskahCreateForm />
		</FormSection>
	);
};
