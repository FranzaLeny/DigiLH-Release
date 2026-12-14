'use client';

import dynamic from 'next/dynamic';
import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useGetPresensiPengaturanDetail } from '../../hooks';
import { getPresensiPengaturanActions } from '../../service';
import { PengaturanDetail } from '../form/pengaturan-detail';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

export const PresensiPengaturanDetailPage = ({ isModal }: { isModal?: boolean }) => {
	const { pengaturanId } = useParams<{ pengaturanId: string }>();
	const { user, isPending } = useSessionContext();

	const actions = getPresensiPengaturanActions({ userRole: user?.role });
	const hasAccess = actions.has('detail');

	const { data: pengaturanData, isFetching } = useGetPresensiPengaturanDetail(pengaturanId);

	if (isPending || isFetching) {
		return <PageLoading />;
	}

	if (!pengaturanData || !hasAccess) {
		return notFound();
	}

	if (isModal) {
		return (
			<DialogSection title={TITLES.detail}>
				{(onClose) => <PengaturanDetail data={pengaturanData} onClose={onClose} />}
			</DialogSection>
		);
	}

	return (
		<FormSection title={TITLES.detail}>
			<PengaturanDetail data={pengaturanData} />
		</FormSection>
	);
};

export default PresensiPengaturanDetailPage;
