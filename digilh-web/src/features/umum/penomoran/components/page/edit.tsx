'use client';

import dynamic from 'next/dynamic';
import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useGetPenomoranDetail } from '../../hooks';
import { getPenomoranActions } from '../../service';
import { EditForm } from '../form/edit';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

const title = TITLES.edit;

export const PenomoranEditPage = ({ isModal }: { isModal?: boolean }) => {
	const { penomoranId } = useParams<{ penomoranId: string }>();
	const { user, isPending } = useSessionContext();
	const { data, isFetching } = useGetPenomoranDetail(penomoranId);

	if (isPending || isFetching) return <PageLoading />;

	const actions = getPenomoranActions({ status: data?.status, userRole: user?.role });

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
