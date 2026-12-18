'use client';

import dynamic from 'next/dynamic';
import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useGetSuratPengantarDetail } from '../../hooks';
import { getSuratPengantarActions } from '../../service';
import { TerimaForm } from '../form/terima';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

const title = TITLES.terima;

export const SuratPengantarTerimaPage = ({ isModal }: { isModal?: boolean }) => {
	const { suratPengantarId } = useParams<{ suratPengantarId: string }>();
	const { user, isPending } = useSessionContext();
	const { data, isFetching } = useGetSuratPengantarDetail(suratPengantarId);

	if (isPending || isFetching) return <PageLoading />;

	const actions = getSuratPengantarActions({ status: data?.status, userRole: user?.role });
	if (!data || !actions.has('terima')) return notFound();

	if (isModal) {
		return (
			<DialogSection title={title}>
				{(onClose) => <TerimaForm data={data} onClose={onClose} />}
			</DialogSection>
		);
	}
	return (
		<FormSection title={title}>
			<TerimaForm data={data} />
		</FormSection>
	);
};
