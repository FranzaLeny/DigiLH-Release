'use client';

import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { useGetSuratKeluarDetail } from '../../hooks';
import { getSuratKeluarActions } from '../../service';
import { ViewForm } from '../form/view';

type ViewPageProps = { isModal?: boolean };

export const SuratKeluarViewPage = ({ isModal = false }: ViewPageProps) => {
	const { suratKeluarId } = useParams<{ suratKeluarId: string }>();

	const { user, isPending } = useSessionContext();
	const { data, isFetching } = useGetSuratKeluarDetail(suratKeluarId);

	if (isPending || isFetching) return <PageLoading />;

	const actions = getSuratKeluarActions({ status: data?.status, userRole: user?.role });
	const hasAccess = actions.has('view');

	if (!data || !hasAccess) return notFound();

	if (isModal) {
		return (
			<DialogSection title='Detail Surat Keluar'>
				{(onClose) => <ViewForm data={data} onClose={onClose} />}
			</DialogSection>
		);
	}

	return <ViewForm data={data} />;
};
