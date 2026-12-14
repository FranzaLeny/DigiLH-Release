'use client';

import dynamic from 'next/dynamic';
import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useGetFaqDetail } from '../../hooks';
import { getFaqActions } from '../../service';
import { UpsertForm } from '../form/upsert';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

const title = TITLES.edit;

export const FaqEditPage = ({ isModal }: { isModal?: boolean }) => {
	const { faqId } = useParams<{ faqId: string }>();
	const { user, isPending } = useSessionContext();
	const { data, isFetching } = useGetFaqDetail(faqId);

	if (isPending || isFetching) return <PageLoading />;

	const actions = getFaqActions({ status: data?.status, userRole: user?.role });
	const hasAccess = actions.has('edit');

	if (!data || !hasAccess) return notFound();

	if (isModal) {
		return (
			<DialogSection className='sm:max-w-4xl' title={title}>
				{(onClose) => <UpsertForm data={data} id={faqId} isEdit onClose={onClose} />}
			</DialogSection>
		);
	}

	return (
		<FormSection title={title}>
			<UpsertForm data={data} id={faqId} isEdit />
		</FormSection>
	);
};
