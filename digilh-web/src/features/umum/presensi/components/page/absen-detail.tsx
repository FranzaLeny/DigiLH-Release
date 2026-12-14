'use client';

import dynamic from 'next/dynamic';
import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useGetPresensiAbsenDetail } from '../../hooks';
import { getPresensiAbsenActions } from '../../service';
import { AbsenDetail } from '../form/absen-detail';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

export const PresensiAbsenDetailPage = ({ isModal }: { isModal?: boolean }) => {
	const { absenId } = useParams<{ absenId: string }>();
	const { user, isPending } = useSessionContext();
	const { data: absenData, isFetching } = useGetPresensiAbsenDetail(absenId);

	const actions = getPresensiAbsenActions({ userRole: user?.role, status: absenData?.status });
	const hasAccess = actions.has('detail');

	if (isPending || isFetching) {
		return <PageLoading />;
	}

	if (!absenData || !hasAccess) {
		return notFound();
	}

	if (isModal) {
		return (
			<DialogSection title={TITLES.detail}>
				{(onClose) => <AbsenDetail data={absenData} onClose={onClose} />}
			</DialogSection>
		);
	}

	return (
		<FormSection title={TITLES.detail}>
			<AbsenDetail data={absenData} />
		</FormSection>
	);
};

export default PresensiAbsenDetailPage;
