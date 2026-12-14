'use client';

import dynamic from 'next/dynamic';
import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useGetSuratMasukDetail } from '../../hooks';
import { getSuratMasukActions } from '../../service';
import { EditForm } from '../form/edit';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

const title = TITLES.edit;

export const SuratMasukEditPage = ({ isModal }: { isModal?: boolean }) => {
	const { suratMasukId } = useParams<{ suratMasukId: string }>();
	const { user, isFetchingPegawai, isPending } = useSessionContext();
	const { data, isFetching } = useGetSuratMasukDetail(suratMasukId);

	if (isPending || isFetchingPegawai || isFetching) return <PageLoading />;

	const actions = getSuratMasukActions({ status: data?.status, userRole: user?.role });
	if (!data || !actions.has('edit')) return notFound();

	if (isModal) {
		return (
			<DialogSection className='sm:max-w-2xl' title={title}>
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
