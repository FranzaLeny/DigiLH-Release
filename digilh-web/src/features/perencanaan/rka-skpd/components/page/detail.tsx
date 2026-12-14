'use client';

import dynamic from 'next/dynamic';
import { notFound, useParams, useRouter } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useGetRkaSkpdDetail } from '../../hooks';
import { getRkaSkpdActions } from '../../service';
import { RkaSkpdDetailForm } from '../form/detail-form';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

export const RkaSkpdDetailPage = ({ isModal }: { isModal?: boolean }) => {
	const { rkaSkpdId } = useParams<{ rkaSkpdId: string }>();
	const { back } = useRouter();
	const { user, isPending } = useSessionContext();
	const { data: skpdData, isFetching } = useGetRkaSkpdDetail(rkaSkpdId);

	const actions = getRkaSkpdActions({ userRole: user?.role });
	const hasAccess = actions.has('view');

	if (isPending || isFetching) return <PageLoading />;

	if (!hasAccess || !skpdData) return notFound();

	const handleClose = () => back();

	if (isModal) {
		return (
			<DialogSection title={`${TITLES.view}: ${skpdData.namaSkpd}`}>
				{(onClose) => <RkaSkpdDetailForm onClose={onClose} skpdData={skpdData} />}
			</DialogSection>
		);
	}

	return (
		<FormSection title={`${TITLES.view}: ${skpdData.namaSkpd}`}>
			<RkaSkpdDetailForm onClose={handleClose} skpdData={skpdData} />
		</FormSection>
	);
};
