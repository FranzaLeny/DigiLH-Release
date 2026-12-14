'use client';

import dynamic from 'next/dynamic';
import { notFound } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { getPresensiAbsenActions } from '../../service';
import { AbsenForm } from '../form/absen-form';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

export const PresensiAbsenCreatePage = ({ isModal }: { isModal?: boolean }) => {
	const { user, isPending } = useSessionContext();

	const actions = getPresensiAbsenActions({ userRole: user?.role });
	const hasAccess = actions.has('create') || actions.has('createOwned');

	if (isPending) {
		return <PageLoading />;
	}

	if (!hasAccess || !user?.id) {
		return notFound();
	}

	const title = 'Ajukan Ketidakhadiran (Absen/Cuti/Sakit)';

	if (isModal) {
		return (
			<DialogSection title={title}>
				{(onClose) => <AbsenForm onClose={onClose} userId={user?.id} />}
			</DialogSection>
		);
	}

	return (
		<FormSection title={title}>
			<AbsenForm userId={user?.id} />
		</FormSection>
	);
};

export default PresensiAbsenCreatePage;
