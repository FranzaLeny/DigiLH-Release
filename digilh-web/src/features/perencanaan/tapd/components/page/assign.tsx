'use client';

import dynamic from 'next/dynamic';
import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useGetTapdDetail } from '../../hooks';
import { getTapdActions } from '../../service';
import { TapdAssignForm } from '../form/assign-form';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

export const TapdAssignPage = ({ isModal }: { isModal?: boolean }) => {
	const { tapdId } = useParams<{ tapdId: string }>();
	const { user, isPending } = useSessionContext();
	const { data, isFetching: isFetchingTapd } = useGetTapdDetail(tapdId);

	const actions = getTapdActions({ userRole: user?.role, status: data?.status });
	const hasAccess = actions.has('assign');

	if (isPending || isFetchingTapd) return <PageLoading />;

	if (!hasAccess || !data) return notFound();

	if (isModal) {
		return (
			<DialogSection title={TITLES.assign}>
				{(onClose) => <TapdAssignForm onClose={onClose} tapd={data} />}
			</DialogSection>
		);
	}

	return (
		<FormSection title={TITLES.assign}>
			<TapdAssignForm tapd={data} />
		</FormSection>
	);
};
