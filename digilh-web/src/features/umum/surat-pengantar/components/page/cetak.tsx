'use client';

import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { PageLoading } from '@/shared/components/ui/loading';
import { useGetSuratPengantarDetail } from '../../hooks';
import { getSuratPengantarActions } from '../../service';
import { CetakSuratPengantarContainer } from '../common/cetak-container';

export const SuratPengantarCetakPage = () => {
	const { suratPengantarId } = useParams<{ suratPengantarId: string }>();
	const { user, isPending } = useSessionContext();
	const { data, isFetching } = useGetSuratPengantarDetail(suratPengantarId);

	if (isPending || isFetching) return <PageLoading />;

	const actions = getSuratPengantarActions({ status: data?.status, userRole: user?.role });
	if (!data || !actions.has('cetak')) return notFound();

	return <CetakSuratPengantarContainer data={data} />;
};
