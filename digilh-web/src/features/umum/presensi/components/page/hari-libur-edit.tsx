'use client';

import dynamic from 'next/dynamic';
import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { useGetPresensiHariLiburDetail } from '../../hooks';
import { getPresensiHariLiburActions } from '../../service';
import { HariLiburForm } from '../form/hari-libur-form';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

export const PresensiHariLiburEditPage = ({ isModal }: { isModal?: boolean }) => {
	const { hariLiburId } = useParams<{ hariLiburId: string }>();
	const { user, isPending } = useSessionContext();

	const actions = getPresensiHariLiburActions({ userRole: user?.role });
	const hasAccess = actions.has('edit');

	const { data: hariLiburData, isFetching } = useGetPresensiHariLiburDetail(hariLiburId);

	if (isPending || isFetching) {
		return <PageLoading />;
	}

	if (!hariLiburData || !hasAccess || !user?.id) {
		return notFound();
	}

	const title = 'Ubah Hari Libur';

	if (isModal) {
		return (
			<DialogSection title={title}>
				{(onClose) => <HariLiburForm initialData={hariLiburData} onClose={onClose} userId={user?.id} />}
			</DialogSection>
		);
	}

	return (
		<FormSection title={title}>
			<HariLiburForm initialData={hariLiburData} userId={user?.id} />
		</FormSection>
	);
};

export default PresensiHariLiburEditPage;
