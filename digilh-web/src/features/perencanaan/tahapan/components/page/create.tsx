'use client';

import dynamic from 'next/dynamic';
import { notFound, useSearchParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useGetTahapanDetail } from '../../hooks';
import { getTahapanActions } from '../../service';
import { TahapanForm } from '../form/main';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

export const TahapanCreatePage = ({ isModal }: { isModal?: boolean }) => {
	const searchParams = useSearchParams();
	const copyFromId = searchParams.get('copyFrom');

	const { user, isPending } = useSessionContext();
	const { data: copyData, isFetching: isFetchingCopy } = useGetTahapanDetail(copyFromId || '');

	if (isPending || (isFetchingCopy && copyFromId)) return <PageLoading />;

	const actions = getTahapanActions({ userRole: user?.role });
	const hasAccess = actions.has('create');

	if (!hasAccess) return notFound();

	const title = copyFromId ? TITLES.copy : TITLES.create;

	if (isModal) {
		return (
			<DialogSection title={title}>
				{(onClose) => <TahapanForm data={copyData} isEdit={false} onClose={onClose} />}
			</DialogSection>
		);
	}
	return (
		<FormSection title={title}>
			<TahapanForm data={copyData} isEdit={false} />
		</FormSection>
	);
};
