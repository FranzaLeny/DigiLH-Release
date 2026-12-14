'use client';

import dynamic from 'next/dynamic';
import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useGetSkpdDetail } from '../../hooks';
import { getSkpdActions } from '../../service';
import { EditForm } from '../form/edit';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

const title = TITLES.edit;

export const SkpdEditPage = ({ isModal }: { isModal?: boolean }) => {
	const { skpdId } = useParams<{ skpdId: string }>();
	const { user, isPending } = useSessionContext();
	const { data, isFetching } = useGetSkpdDetail(skpdId);

	if (isPending || isFetching) return <PageLoading />;

	const actions = getSkpdActions({ status: data?.status, userRole: user?.role });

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
