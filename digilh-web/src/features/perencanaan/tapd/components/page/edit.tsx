'use client';

import dynamic from 'next/dynamic';
import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useGetTapdDetail } from '../../hooks';
import { getTapdActions } from '../../service';
import { TapdForm } from '../form/upsert-form';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);
export const TapdEditPage = ({ isModal }: { isModal?: boolean }) => {
	const { tapdId } = useParams<{ tapdId: string }>();
	const { user, isPending } = useSessionContext();
	const { data: tapdData, isFetching } = useGetTapdDetail(tapdId);

	const actions = getTapdActions({ userRole: user?.role, status: tapdData?.status });
	const hasAccess = actions.has('edit');

	if (isPending || isFetching) return <PageLoading />;

	if (!hasAccess || !tapdData) return notFound();

	if (isModal) {
		return (
			<DialogSection title={TITLES.edit}>
				{(onClose) => <TapdForm data={tapdData} onClose={onClose} />}
			</DialogSection>
		);
	}

	return (
		<FormSection title={TITLES.edit}>
			<TapdForm data={tapdData} />
		</FormSection>
	);
};
