'use client';

import dynamic from 'next/dynamic';
import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useLabTitikPantauDetail } from '../../hooks';
import { getLabTitikPantauActions } from '../../service';
import { ViewForm } from '../form/view';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

const title = TITLES.view;

export const LabTitikPantauViewPage = ({ isModal }: { isModal?: boolean }) => {
	const { titikPantauId } = useParams<{ titikPantauId: string }>();
	const { data, isFetching } = useLabTitikPantauDetail(titikPantauId);
	const { user, isPending } = useSessionContext();

	if (isPending || isFetching) return <PageLoading />;

	const actions = getLabTitikPantauActions({ status: data?.status, userRole: user?.role });
	const hasAccess = actions.has('view');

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
