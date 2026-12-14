'use client';

import dynamic from 'next/dynamic';
import { notFound } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { getDokumenPublikActions } from '../../service';
import { KategoriCreateForm } from '../form/kategori-create';

const title = TITLES.createKategori;

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

export const KategoriDokumenCreatePage = ({ isModal }: { isModal?: boolean }) => {
	const { user, isPending } = useSessionContext();

	if (isPending) return <PageLoading />;

	const actions = getDokumenPublikActions({ userRole: user?.role });
	const hasAccess = actions.has('create');

	if (!hasAccess) return notFound();

	if (isModal) {
		return (
			<DialogSection title={title}>
				{(onClose) => <KategoriCreateForm onClose={onClose} />}
			</DialogSection>
		);
	}
	return (
		<FormSection title={title}>
			<KategoriCreateForm />
		</FormSection>
	);
};
