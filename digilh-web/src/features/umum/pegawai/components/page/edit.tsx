'use client';

import dynamic from 'next/dynamic';
import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useGetPegawaiDetail } from '../../hooks';
import { getPegawaiActions } from '../../service';
import { EditForm } from '../form/edit';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

const title = TITLES.edit;

export const PegawaiEditPage = ({ isModal }: { isModal?: boolean }) => {
	const { pegawaiId } = useParams<{ pegawaiId: string }>();
	const { data, isFetching } = useGetPegawaiDetail(pegawaiId);
	const { user, isPending } = useSessionContext();

	if (isPending || isFetching) return <PageLoading />;

	const actions = getPegawaiActions({ status: data?.status, userRole: user?.role });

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
