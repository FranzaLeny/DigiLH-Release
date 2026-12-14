'use client';

import dynamic from 'next/dynamic';
import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useGetPresensiHariLiburDetail } from '../../hooks';
import { getPresensiHariLiburActions } from '../../service';
import { HariLiburDetail } from '../form/hari-libur-detail';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

export const PresensiHariLiburDetailPage = ({ isModal }: { isModal?: boolean }) => {
	const { hariLiburId } = useParams<{ hariLiburId: string }>();
	const { user, isPending } = useSessionContext();

	const actions = getPresensiHariLiburActions({ userRole: user?.role });
	const hasAccess = actions.has('detail');

	const { data: hariLiburData, isFetching } = useGetPresensiHariLiburDetail(hariLiburId);

	if (isPending || isFetching) {
		return <PageLoading />;
	}

	if (!hariLiburData || !hasAccess) {
		return notFound();
	}

	if (isModal) {
		return (
			<DialogSection title={TITLES.detail}>
				{(onClose) => <HariLiburDetail data={hariLiburData} onClose={onClose} />}
			</DialogSection>
		);
	}

	return (
		<FormSection title={TITLES.detail}>
			<HariLiburDetail data={hariLiburData} />
		</FormSection>
	);
};

export default PresensiHariLiburDetailPage;
