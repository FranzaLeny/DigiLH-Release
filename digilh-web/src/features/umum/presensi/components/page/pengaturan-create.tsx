'use client';

import dynamic from 'next/dynamic';
import { notFound, useSearchParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { useGetSkpdDetail } from '@/features/umum/skpd/hooks';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { getPresensiPengaturanActions } from '../../service';
import { PengaturanForm } from '../form/pengaturan-form';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

export const PresensiPengaturanCreatePage = ({ isModal }: { isModal?: boolean }) => {
	const { user, isPending } = useSessionContext();
	const searchParams = useSearchParams();
	const skpdId = searchParams.get('skpdId') || undefined;

	const { data: skpdData, isFetching: isFetchingSkpd } = useGetSkpdDetail(skpdId || '', {
		enabled: !!skpdId
	});

	const actions = getPresensiPengaturanActions({ userRole: user?.role });
	const hasAccess = actions.has('create');

	if (isPending || (skpdId && isFetchingSkpd)) {
		return <PageLoading />;
	}

	if (!hasAccess) {
		return notFound();
	}

	const title = 'Buat Pengaturan Geofence';

	if (isModal) {
		return (
			<DialogSection title={title}>
				{(onClose) => <PengaturanForm namaSkpd={skpdData?.nama} onClose={onClose} skpdId={skpdId} />}
			</DialogSection>
		);
	}

	return (
		<FormSection title={title}>
			<PengaturanForm namaSkpd={skpdData?.nama} skpdId={skpdId} />
		</FormSection>
	);
};

export default PresensiPengaturanCreatePage;
