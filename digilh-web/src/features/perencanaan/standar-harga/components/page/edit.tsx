'use client';

import dynamic from 'next/dynamic';
import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useStandarHargaDetail } from '../../hooks';
import { getDefaultStandarHargaValues, getStandarHargaActions } from '../../service';
import { UpsertForm } from '../form/upsert';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

export const StandarHargaEditPage = ({ isModal }: { isModal?: boolean }) => {
	const { standarHargaId } = useParams<{ standarHargaId: string }>();
	const { data, isFetching } = useStandarHargaDetail(standarHargaId);
	const { user, isPending } = useSessionContext();

	const actions = getStandarHargaActions({ status: data?.status, userRole: user?.role });
	const hasAccess = actions.has('edit');

	if (isPending || isFetching) return <PageLoading />;

	if (!hasAccess || !data) return notFound();

	const title = TITLES.edit;
	const defaultValues = getDefaultStandarHargaValues(data);

	if (isModal) {
		return (
			<DialogSection title={title}>
				{(onClose) => <UpsertForm data={defaultValues} id={standarHargaId} isEdit onClose={onClose} />}
			</DialogSection>
		);
	}
	return (
		<FormSection title={title}>
			<UpsertForm data={defaultValues} id={standarHargaId} isEdit />
		</FormSection>
	);
};
