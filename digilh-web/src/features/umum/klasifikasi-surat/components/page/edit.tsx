'use client';

import dynamic from 'next/dynamic';
import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useGetSuratKlasifikasiDetail } from '../../hooks';
import { getSuratKlasifikasiActions } from '../../service';
import { EditForm } from '../form/edit';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

const title = TITLES.edit;

export const SuratKlasifikasiEditPage = ({ isModal }: { isModal?: boolean }) => {
	const { suratKlasifikasiId } = useParams<{ suratKlasifikasiId: string }>();
	const { user, isPending } = useSessionContext();
	const { data, isFetching } = useGetSuratKlasifikasiDetail(suratKlasifikasiId);

	if (isPending || isFetching) return <PageLoading />;

	const actions = getSuratKlasifikasiActions({ status: data?.status, userRole: user?.role });

	const hasAccess = actions.has('edit');

	if (!data || !hasAccess) return notFound();

	if (isModal) {
		return (
			<DialogSection title={title}>
				{(onClose) => <EditForm data={data} onClose={onClose} />}
			</DialogSection>
		);
	}
	return (
		<FormSection title={title}>
			<EditForm data={data} />
		</FormSection>
	);
};
