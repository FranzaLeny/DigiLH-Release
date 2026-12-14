'use client';

import { notFound, useParams } from 'next/navigation';
import { useRef } from 'react';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { PageLoading } from '@/shared/components/ui/loading';
import { useGetPerjalananDinasDetail } from '../../hooks';
import { getPerjalananDinasActions } from '../../service';
import { UpsertForm } from '../form/upsert';

export const PerjalananDinasEditPage = ({ isModal: _isModal }: { isModal?: boolean } = {}) => {
	const { user, isPending } = useSessionContext();
	const { perjalananDinasId: id } = useParams<{ perjalananDinasId: string }>();
	const { data, isFetching } = useGetPerjalananDinasDetail(id);
	const topRef = useRef<HTMLDivElement>(null);
	if (isPending || isFetching) return <PageLoading />;

	const actions = getPerjalananDinasActions({
		status: data?.status,
		userRole: user?.role,
		withSpd: data?.withSpd,
		spdStatus: data?.spdStatus,
		userId: user?.id,
		createdBy: data?.createdBy
	});

	const hasAccess = actions.has('edit');

	if (!data || !hasAccess) return notFound();

	return (
		<section className='mx-auto h-fit w-full max-w-6xl space-y-2' ref={topRef}>
			<UpsertForm defaultValues={data} topRef={topRef} />
		</section>
	);
};
