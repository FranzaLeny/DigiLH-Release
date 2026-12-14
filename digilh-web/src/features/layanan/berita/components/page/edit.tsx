'use client';

import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { PageLoading } from '@/shared/components/ui/loading';
import { useGetBeritaDetail } from '../../hooks';
import { getBeritaActions } from '../../service';
import { UpsertForm } from '../form/upsert';

export const BeritaEditPage = () => {
	const { beritaId } = useParams<{ beritaId: string }>();

	const { data, isFetching } = useGetBeritaDetail(beritaId);
	const { user, isPending } = useSessionContext();

	if (isFetching || isPending) return <PageLoading />;
	const permissions = getBeritaActions({ status: data?.status, userRole: user?.role });
	const hasAccess = permissions.has('edit');
	if (!data || !hasAccess) return notFound();

	return <UpsertForm data={data} id={beritaId} />;
};
