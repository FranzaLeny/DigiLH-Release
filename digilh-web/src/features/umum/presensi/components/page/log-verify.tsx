'use client';

import dynamic from 'next/dynamic';
import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useGetPresensiLogDetail } from '../../hooks';
import { getPresensiLogActions } from '../../service';
import { VerificationForm } from '../form/verification';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

const title = TITLES.verify;

export const PresensiLogVerifyPage = ({ isModal }: { isModal?: boolean }) => {
	const { presensiLogId } = useParams<{ presensiLogId: string }>();
	const { user, isPending } = useSessionContext();
	const { data, isFetching } = useGetPresensiLogDetail(presensiLogId);

	if (isPending || isFetching) return <PageLoading />;

	if (!data) return notFound();
	const actions = getPresensiLogActions({ userRole: user?.role, status: data.status });
	const hasAccess = actions.has('verify');

	if (!hasAccess) return notFound();
	if (isModal) {
		return (
			<DialogSection title={title}>
				{(onClose) => <VerificationForm data={data} onClose={onClose} />}
			</DialogSection>
		);
	}

	return (
		<FormSection title={title}>
			<VerificationForm data={data} onClose={() => {}} />
		</FormSection>
	);
};
export default PresensiLogVerifyPage;
