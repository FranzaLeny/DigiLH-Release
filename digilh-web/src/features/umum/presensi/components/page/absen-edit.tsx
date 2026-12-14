'use client';

import dynamic from 'next/dynamic';
import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { useGetPresensiAbsenDetail } from '../../hooks';
import { getPresensiAbsenActions } from '../../service';
import { AbsenForm } from '../form/absen-form';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

export const PresensiAbsenEditPage = ({ isModal }: { isModal?: boolean }) => {
	const { absenId } = useParams<{ absenId: string }>();
	const { user, isPending } = useSessionContext();

	const { data: absenData, isFetching } = useGetPresensiAbsenDetail(absenId);

	const actions = getPresensiAbsenActions({ userRole: user?.role, status: absenData?.status });
	const hasAccess = actions.has('edit');

	if (isPending || isFetching) {
		return <PageLoading />;
	}

	if (!absenData || !hasAccess || !user?.id) {
		return notFound();
	}

	const title = 'Ubah Pengajuan Absen';

	if (isModal) {
		return (
			<DialogSection title={title}>
				{(onClose) => <AbsenForm initialData={absenData} onClose={onClose} userId={user?.id} />}
			</DialogSection>
		);
	}

	return (
		<FormSection title={title}>
			<AbsenForm initialData={absenData} userId={user?.id} />
		</FormSection>
	);
};

export default PresensiAbsenEditPage;
