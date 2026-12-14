'use client';

import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useGetKopSuratDetail } from '../../hooks';
import { getKopSuratActions } from '../../service';
import { ViewForm } from '../form/view';

const title = TITLES.view;

export const KopSuratViewPage = ({ isModal }: { isModal?: boolean }) => {
	const { kopSuratId } = useParams<{ kopSuratId: string }>();
	const { data, isFetching } = useGetKopSuratDetail({ id: kopSuratId });
	const { user, isPending } = useSessionContext();

	if (isPending || isFetching) return <PageLoading />;

	const actions = getKopSuratActions({ status: data?.status, userRole: user?.role });

	const hasAccess = actions.has('view');

	if (!data || !hasAccess) return notFound();

	if (isModal) {
		return (
			<DialogSection title={title}>
				{(onClose) => <ViewForm data={data} onClose={onClose} />}
			</DialogSection>
		);
	}
	return (
		<section className='mx-auto flex h-full grow flex-col'>
			<ViewForm data={data} />
		</section>
	);
};
