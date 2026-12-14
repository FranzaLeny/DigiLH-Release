'use client';

import dynamic from 'next/dynamic';
import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useGetAkunPerencanaanDetail } from '../../hooks';
import { getAkunActions } from '../../service';
import { ViewForm } from '../form/view';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

const title = TITLES.view;

export const AkunViewPage = ({ isModal }: { isModal?: boolean }) => {
	const { akunId } = useParams<{ akunId: string }>();
	const { data, isFetching } = useGetAkunPerencanaanDetail(akunId);
	const { user, isPending } = useSessionContext();

	const actions = getAkunActions({ userRole: user?.role });
	const hasAccess = actions.has('view');

	if (isPending || isFetching) return <PageLoading />;

	if (!hasAccess || !data) return notFound();

	if (isModal) {
		return (
			<DialogSection title={title}>
				{(onClose) => <ViewForm data={data} onClose={onClose} />}
			</DialogSection>
		);
	}
	return (
		<FormSection title={title}>
			<ViewForm data={data} />
		</FormSection>
	);
};
