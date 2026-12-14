'use client';

import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { PageLoading } from '@/shared/components/ui/loading';
import { STATUS } from '@/shared/constants/status';
import { usePengujianDetail } from '../../hooks';
import { getPengujianActions } from '../../service';
import { UpsertForm } from '../form/upsert';

export const PengujianEditPage = () => {
	const { labPengujianId } = useParams<{ labPengujianId: string }>();
	const { data, isLoading } = usePengujianDetail(labPengujianId);
	const { user, isPending } = useSessionContext();

	const actions = getPengujianActions({ status: data?.status, userRole: user?.role });
	const hasAccess = actions.has('edit');

	if (isPending || isLoading) return <PageLoading />;

	if (!hasAccess || !data) return notFound();

	// If registered, cannot edit
	if (data.status >= STATUS.REGISTERED) return notFound();

	return <UpsertForm canUpdate defaultValues={data} />;
};
