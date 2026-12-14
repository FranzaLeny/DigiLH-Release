'use client';

import dynamic from 'next/dynamic';
import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useGetFaqDetail } from '../../hooks';
import { getFaqActions } from '../../service';
import { ViewForm } from '../form/view';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

const title = TITLES.view;

export const FaqViewPage = ({ isModal }: { isModal?: boolean }) => {
	const { faqId } = useParams<{ faqId: string }>();
	const { user, isPending } = useSessionContext();
	const { data, isFetching } = useGetFaqDetail(faqId);

	if (isPending || isFetching) return <PageLoading />;

	const actions = getFaqActions({ status: data?.status, userRole: user?.role });
	const hasAccess = actions.has('view');

	if (!data || !hasAccess) return notFound();

	if (isModal) {
		return (
			<DialogSection className='sm:max-w-4xl' title={title}>
				{(onClose) => <ViewForm data={data} onClose={onClose} />}
			</DialogSection>
		);
	}

	return (
		<FormSection title={title}>
			<ViewForm data={data} />
		</FormSection>
	);
};
