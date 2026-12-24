'use client';

import dynamic from 'next/dynamic';
import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { JENIS_NASKAH_TITLES } from '../../constants';
import { useGetJenisNaskahDetail } from '../../hooks';
import { getJenisNaskahActions } from '../../service';
import { JenisNaskahEditForm } from '../form/jenis-naskah-edit';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

const title = JENIS_NASKAH_TITLES.edit;

export const JenisNaskahEditPage = ({ isModal }: { isModal?: boolean }) => {
	const { jenisNaskahId } = useParams<{ jenisNaskahId: string }>();
	const { user, isPending } = useSessionContext();
	const { data, isFetching } = useGetJenisNaskahDetail(jenisNaskahId);

	if (isPending || isFetching) return <PageLoading />;

	const actions = getJenisNaskahActions({ status: data?.status, userRole: user?.role });
	const hasAccess = actions.has('edit');

	if (!data || !hasAccess) return notFound();

	if (isModal) {
		return (
			<DialogSection title={title}>
				{(onClose) => <JenisNaskahEditForm data={data} onClose={onClose} />}
			</DialogSection>
		);
	}
	return (
		<FormSection title={title}>
			<JenisNaskahEditForm data={data} />
		</FormSection>
	);
};
