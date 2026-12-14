'use client';

import dynamic from 'next/dynamic';
import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useGetPresensiLogDetail } from '../../hooks';
import { getPresensiLogActions } from '../../service';
import { LogDetailView } from '../form/detail';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

const title = TITLES.detail;

export const PresensiLogViewPage = ({ isModal }: { isModal?: boolean }) => {
	const { presensiLogId } = useParams<{ presensiLogId: string }>();
	const { user, isPending } = useSessionContext();
	const { data, isFetching } = useGetPresensiLogDetail(presensiLogId);

	if (isPending || isFetching) return <PageLoading />;

	const actions = getPresensiLogActions({ userRole: user?.role });
	const hasAccess = actions.has('detail');

	if (!data || !hasAccess) return notFound();

	if (isModal) {
		return (
			<DialogSection title={title}>
				{(onClose) => <LogDetailView data={data} onClose={onClose} />}
			</DialogSection>
		);
	}

	return (
		<FormSection title={title}>
			<LogDetailView data={data} />
		</FormSection>
	);
};
export default PresensiLogViewPage;
