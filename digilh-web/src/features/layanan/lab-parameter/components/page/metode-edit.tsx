'use client';

import dynamic from 'next/dynamic';
import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useLabParameterDetail } from '../../hooks';
import { getDefaultLabMetodeValues, getLabParameterActions } from '../../service';
import { MetodeUpsertForm } from '../form/metode-upsert';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

export const LabMetodeEditPage = ({ isModal }: { isModal?: boolean }) => {
	const { parameterId, metodeId } = useParams<{ parameterId: string; metodeId: string }>();
	const { data: parameter, isFetching } = useLabParameterDetail(parameterId);
	const { user, isPending } = useSessionContext();

	if (isPending || isFetching) return <PageLoading />;

	const metode = parameter?.metode?.find((item) => item.id === metodeId);
	const actions = getLabParameterActions({ status: metode?.status, userRole: user?.role });
	const hasAccess = actions.has('edit');
	if (!hasAccess || !parameter || !metode) return notFound();

	const title = TITLES.editMetode;
	const defaultValues = getDefaultLabMetodeValues(parameterId, metode);

	if (isModal) {
		return (
			<DialogSection title={title}>
				{(onClose) => (
					<MetodeUpsertForm
						data={defaultValues}
						id={metodeId}
						isEdit
						onClose={onClose}
						parameter={parameter}
					/>
				)}
			</DialogSection>
		);
	}
	return (
		<FormSection title={title}>
			<MetodeUpsertForm data={defaultValues} id={metodeId} isEdit parameter={parameter} />
		</FormSection>
	);
};
