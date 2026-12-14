'use client';

import dynamic from 'next/dynamic';
import { notFound } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { getPresensiHariLiburActions } from '../../service';
import { HariLiburForm } from '../form/hari-libur-form';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

export const PresensiHariLiburCreatePage = ({ isModal }: { isModal?: boolean }) => {
	const { user, isPending } = useSessionContext();

	const actions = getPresensiHariLiburActions({ userRole: user?.role });
	const hasAccess = actions.has('create');

	if (isPending) {
		return <PageLoading />;
	}

	if (!hasAccess || !user?.id) {
		return notFound();
	}

	const title = 'Tambah Hari Libur';

	if (isModal) {
		return (
			<DialogSection title={title}>
				{(onClose) => <HariLiburForm initialData={null} onClose={onClose} userId={user?.id} />}
			</DialogSection>
		);
	}

	return (
		<FormSection title={title}>
			<HariLiburForm userId={user?.id} />
		</FormSection>
	);
};

export default PresensiHariLiburCreatePage;
