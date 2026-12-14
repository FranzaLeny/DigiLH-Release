'use client';

import dynamic from 'next/dynamic';
import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useSumberDanaDetail } from '../../hooks';
import { getDefaultSumberDanaValues, getSumberDanaActions } from '../../service';
import { UpsertForm } from '../form/upsert';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

export const SumberDanaEditPage = ({ isModal }: { isModal?: boolean }) => {
	const { sumberDanaId } = useParams<{ sumberDanaId: string }>();
	const { data, isFetching } = useSumberDanaDetail(sumberDanaId);
	const { user, isPending } = useSessionContext();

	const actions = getSumberDanaActions({ userRole: user?.role, status: data?.status });
	const hasAccess = actions.has('edit');

	if (isPending || isFetching) return <PageLoading />;

	if (!hasAccess || !data) return notFound();

	const title = TITLES.edit;
	const defaultValues = getDefaultSumberDanaValues(data);

	if (isModal) {
		return (
			<DialogSection title={title}>
				{(onClose) => <UpsertForm data={defaultValues} id={sumberDanaId} isEdit onClose={onClose} />}
			</DialogSection>
		);
	}

	return (
		<FormSection title={title}>
			<UpsertForm data={defaultValues} id={sumberDanaId} isEdit />
		</FormSection>
	);
};
