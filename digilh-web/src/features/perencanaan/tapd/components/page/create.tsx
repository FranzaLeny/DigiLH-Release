'use client';

import dynamic from 'next/dynamic';
import { notFound, useSearchParams } from 'next/navigation';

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

export const TapdCreatePage = ({ isModal }: { isModal?: boolean }) => {
	const searchParams = useSearchParams();
	const copyFromId = searchParams.get('copyFrom');

	const { user, isPending } = useSessionContext();
	const { data: copyData, isFetching: isFetchingCopy } = useGetTapdDetail(copyFromId || '');

	if (isPending || (isFetchingCopy && copyFromId)) return <PageLoading />;

	const actions = getTapdActions({ userRole: user?.role });
	const hasAccess = actions.has('create');

	if (!hasAccess || (copyFromId && !copyData)) return notFound();

	const title = copyFromId ? TITLES.copy : TITLES.create;
	const defaultValues = copyData ? { ...copyData, id: undefined } : undefined;

	if (isModal) {
		return (
			<DialogSection title={title}>
				{(onClose) => <TapdForm data={defaultValues} onClose={onClose} />}
			</DialogSection>
		);
	}

	return (
		<FormSection title={title}>
			<TapdForm data={defaultValues} />
		</FormSection>
	);
};
