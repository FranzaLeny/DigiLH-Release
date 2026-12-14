'use client';

import dynamic from 'next/dynamic';
import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { useGetSkpdDetail } from '@/features/umum/skpd/hooks';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useGetPresensiPengaturanDetail } from '../../hooks';
import { getPresensiPengaturanActions } from '../../service';
import { PengaturanForm } from '../form/pengaturan-form';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

export const PresensiPengaturanEditPage = ({ isModal }: { isModal?: boolean }) => {
	const { pengaturanId } = useParams<{ pengaturanId: string }>();
	const { user, isPending } = useSessionContext();

	const { data: pengaturanData, isFetching: isFetchingSettings } =
		useGetPresensiPengaturanDetail(pengaturanId);

	const actions = getPresensiPengaturanActions({
		userRole: user?.role,
		status: pengaturanData?.status
	});
	const hasAccess = actions.has('editSettings');

	const skpdId = pengaturanData?.skpdId;

	const { data: skpdData, isFetching: isFetchingSkpd } = useGetSkpdDetail(skpdId || '', {
		enabled: !!skpdId
	});

	if (isPending || isFetchingSettings || (skpdId && isFetchingSkpd)) {
		return <PageLoading />;
	}

	if (!pengaturanData || !hasAccess) {
		return notFound();
	}

	const namaSkpd = skpdData?.nama || pengaturanData.skpd?.nama || 'SKPD Terdaftar';

	if (isModal) {
		return (
			<DialogSection title={TITLES.editSettings}>
				{(onClose) => (
					<PengaturanForm
						initialData={pengaturanData}
						namaSkpd={namaSkpd}
						onClose={onClose}
						skpdId={skpdId}
					/>
				)}
			</DialogSection>
		);
	}

	return (
		<FormSection title={TITLES.editSettings}>
			<PengaturanForm initialData={pengaturanData} namaSkpd={namaSkpd} skpdId={skpdId} />
		</FormSection>
	);
};
export default PresensiPengaturanEditPage;
