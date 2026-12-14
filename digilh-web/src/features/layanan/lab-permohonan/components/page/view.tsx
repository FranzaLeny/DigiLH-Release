'use client';

import dynamic from 'next/dynamic';
import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { usePermohonanDetail } from '../../hooks';
import { getLabPermohonanActions } from '../../service';
import { ViewForm } from '../form/view';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

export const PermohonanViewPage = ({ isModal }: { isModal?: boolean }) => {
	const { labPermohonanId } = useParams<{ labPermohonanId: string }>();
	const { data, isLoading } = usePermohonanDetail(labPermohonanId, {
		enabled: Boolean(labPermohonanId)
	});
	const { user, isPending } = useSessionContext();

	const actions = getLabPermohonanActions({ status: data?.status, userRole: user?.role });
	const hasAccess = actions.has('view');

	if (isPending || isLoading) return <PageLoading />;
	if (!hasAccess || !data) return notFound();

	const canUpdate = actions.has('edit');
	const title = TITLES.view;

	if (isModal) {
		return (
			<DialogSection className='sm:max-w-4xl' title={title}>
				{(onClose) => <ViewForm canUpdate={canUpdate} data={data} onClose={onClose} />}
			</DialogSection>
		);
	}

	return (
		<FormSection title={title}>
			<ViewForm canUpdate={canUpdate} data={data} />
		</FormSection>
	);
};
