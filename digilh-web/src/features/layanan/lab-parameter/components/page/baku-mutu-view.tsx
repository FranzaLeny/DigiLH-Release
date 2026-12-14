'use client';

import dynamic from 'next/dynamic';
import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useLabParameterDetail } from '../../hooks';
import { getLabParameterActions } from '../../service';
import { BakuMutuViewForm } from '../form/baku-mutu-view';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

export const LabBakuMutuViewPage = ({ isModal }: { isModal?: boolean }) => {
	const { parameterId, bakuMutuId } = useParams<{ parameterId: string; bakuMutuId: string }>();
	const { data: parameter, isFetching } = useLabParameterDetail(parameterId);
	const { user, isPending } = useSessionContext();

	if (isPending || isFetching) return <PageLoading />;

	const bakuMutu = parameter?.bakuMutu?.find((item) => item.id === bakuMutuId);
	const actions = getLabParameterActions({ status: bakuMutu?.status, userRole: user?.role });
	const hasAccess = actions.has('view');
	if (!hasAccess || !parameter || !bakuMutu) return notFound();

	const title = TITLES.viewBakuMutu;

	if (isModal) {
		return (
			<DialogSection className='sm:max-w-xl' status={bakuMutu.status} title={title}>
				{(onClose) => <BakuMutuViewForm data={bakuMutu} onClose={onClose} parameter={parameter} />}
			</DialogSection>
		);
	}
	return (
		<FormSection status={bakuMutu.status} title={title}>
			<BakuMutuViewForm data={bakuMutu} parameter={parameter} />
		</FormSection>
	);
};
