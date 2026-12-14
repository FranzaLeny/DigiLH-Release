'use client';

import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { PageLoading } from '@/shared/components/ui/loading';
import { useGetSuratMasukDetail } from '../../hooks';
import { getSuratMasukActions } from '../../service';
import { DisposisiContainer } from '../common/disposisi-container';

export const SuratMasukDisposisiPage = () => {
	const { suratMasukId } = useParams<{ suratMasukId: string }>();
	const { user, isPending } = useSessionContext();
	const { data, isFetching } = useGetSuratMasukDetail(suratMasukId);

	if (isPending || isFetching) return <PageLoading />;

	const actions = getSuratMasukActions({ status: data?.status, userRole: user?.role });
	if (!data || !actions.has('disposisi')) return notFound();

	return <DisposisiContainer data={data} />;
};
