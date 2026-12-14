'use client';

import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useGetSuratMasukDetail } from '../../hooks';
import { getSuratMasukActions } from '../../service';
import { ViewForm } from '../form/view';

type ViewPageProps = { isModal?: boolean };

export const SuratMasukViewPage = ({ isModal = false }: ViewPageProps) => {
	const { suratMasukId } = useParams<{ suratMasukId: string }>();
	const { user, isPending } = useSessionContext();
	const { data, isFetching } = useGetSuratMasukDetail(suratMasukId);

	if (isPending || isFetching) return <PageLoading />;

	const actions = getSuratMasukActions({ status: data?.status, userRole: user?.role });
	if (!data || !actions.has('view')) return notFound();

	if (isModal) {
		return (
			<DialogSection title={TITLES.view}>
				{(onClose) => <ViewForm data={data} onClose={onClose} />}
			</DialogSection>
		);
	}

	return <ViewForm data={data} />;
};
