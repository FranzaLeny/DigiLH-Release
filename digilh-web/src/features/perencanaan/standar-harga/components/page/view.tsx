'use client';

import dynamic from 'next/dynamic';
import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { Loading, PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useStandarHargaDetail } from '../../hooks';
import { getStandarHargaActions } from '../../service';
import { ViewForm } from '../form/view';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

const title = TITLES.view;

export const StandarHargaViewPage = ({ isModal }: { isModal?: boolean }) => {
	const { standarHargaId } = useParams<{ standarHargaId: string }>();
	const { data, isFetching } = useStandarHargaDetail(standarHargaId);
	const { user, isPending } = useSessionContext();

	const actions = getStandarHargaActions({ status: data?.status, userRole: user?.role });
	const hasAccess = actions.has('view');

	if (isPending || isFetching) return <Loading />;

	if (!hasAccess || !data) return notFound();

	if (isModal) {
		return (
			<DialogSection status={data.status} title={title}>
				{(onClose) => <ViewForm data={data} onClose={onClose} />}
			</DialogSection>
		);
	}
	return (
		<FormSection status={data.status} title={title}>
			<ViewForm data={data} />
		</FormSection>
	);
};
