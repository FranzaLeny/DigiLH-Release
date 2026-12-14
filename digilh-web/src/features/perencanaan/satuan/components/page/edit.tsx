'use client';

import dynamic from 'next/dynamic';
import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useSatuanDetail } from '../../hooks';
import { getSatuanActions } from '../../service';
import { UpsertForm } from '../form/upsert';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

export const SatuanEditPage = ({ isModal }: { isModal?: boolean }) => {
	const { satuanId } = useParams<{ satuanId: string }>();
	const { data, isFetching } = useSatuanDetail(satuanId);
	const { user, isPending } = useSessionContext();

	const actions = getSatuanActions({ status: data?.status, userRole: user?.role });
	const hasAccess = actions.has('edit');

	if (isPending || isFetching) return <PageLoading />;

	if (!hasAccess || !data) return notFound();

	const title = TITLES.edit;

	if (isModal) {
		return (
			<DialogSection title={title}>
				{(onClose) => <UpsertForm data={data} id={satuanId} isEdit onClose={onClose} />}
			</DialogSection>
		);
	}
	return (
		<FormSection title={title}>
			<UpsertForm data={data} id={satuanId} isEdit />
		</FormSection>
	);
};
