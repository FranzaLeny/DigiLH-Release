'use client';

import { notFound } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { PageLoading } from '@/shared/components/ui/loading';
import { getPengujianActions } from '../../service';
import { UpsertForm } from '../form/upsert';

export const PengujianCreatePage = () => {
	const { user, isPending } = useSessionContext();

	const actions = getPengujianActions({ userRole: user?.role });
	const hasAccess = actions.has('create');

	if (isPending) return <PageLoading />;

	if (!hasAccess) return notFound();

	return <UpsertForm canCreate />;
};
