'use client';

import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { PageLoading } from '@/shared/components/ui/loading';
import { useGetKopSuratDetail } from '../../hooks';
import { getKopSuratActions } from '../../service';
import { UpsertKopSuratForm } from '../form/upsert';

export const KopSuratEditPage = () => {
	const { kopSuratId } = useParams<{ kopSuratId: string }>();
	const { data, isFetching } = useGetKopSuratDetail({ id: kopSuratId });
	const { user, isPending } = useSessionContext();

	if (isPending || isFetching) return <PageLoading />;

	const actions = getKopSuratActions({ status: data?.status, userRole: user?.role });

	const hasAccess = actions.has('edit');

	if (!data || !hasAccess) return notFound();

	return <UpsertKopSuratForm data={data} id={kopSuratId} />;
};
