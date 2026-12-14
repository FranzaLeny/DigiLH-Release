'use client';

import dynamic from 'next/dynamic';
import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useLabParameterDetail } from '../../hooks';
import { getDefaultLabBakuMutuValues, getLabParameterActions } from '../../service';
import { BakuMutuUpsertForm } from '../form/baku-mutu-upsert';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

export const LabBakuMutuEditPage = ({ isModal }: { isModal?: boolean }) => {
	const { parameterId, bakuMutuId } = useParams<{ parameterId: string; bakuMutuId: string }>();
	const { data: parameter, isFetching } = useLabParameterDetail(parameterId);
	const { user, isPending } = useSessionContext();

	if (isPending || isFetching) return <PageLoading />;

	const bakuMutu = parameter?.bakuMutu?.find((item) => item.id === bakuMutuId);
	const actions = getLabParameterActions({ status: bakuMutu?.status, userRole: user?.role });
	const hasAccess = actions.has('edit');
	if (!hasAccess || !parameter || !bakuMutu) return notFound();

	const title = TITLES.editBakuMutu;
	const defaultValues = getDefaultLabBakuMutuValues(bakuMutu);

	if (isModal) {
		return (
			<DialogSection title={title}>
				{(onClose) => (
					<BakuMutuUpsertForm
						data={defaultValues}
						id={bakuMutuId}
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
			<BakuMutuUpsertForm data={defaultValues} id={bakuMutuId} isEdit parameter={parameter} />
		</FormSection>
	);
};
