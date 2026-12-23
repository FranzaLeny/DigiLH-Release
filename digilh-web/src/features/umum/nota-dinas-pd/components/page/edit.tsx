'use client';

import { notFound, useParams } from 'next/navigation';
import { useRef } from 'react';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { PageLoading } from '@/shared/components/ui/loading';
import { useGetNotaDinasPdDetail } from '../../hooks';
import { getNotaDinasPdActions } from '../../service';
import { UpsertForm } from '../form/upsert';

export const NotaDinasPdEditPage = ({ isModal: _isModal }: { isModal?: boolean } = {}) => {
	const { user, isPending } = useSessionContext();
	const { notaDinasPdId } = useParams<{ notaDinasPdId: string }>();
	const { data, isFetching } = useGetNotaDinasPdDetail(notaDinasPdId);
	const topRef = useRef<HTMLDivElement>(null);

	if (isPending || isFetching) return <PageLoading />;

	const actions = getNotaDinasPdActions({
		status: data?.status,
		userRole: user?.role,
		userId: user?.id,
		createdBy: data?.createdBy
	});

	if (!data || !actions.has('edit')) return notFound();

	return (
		<section className='mx-auto h-fit w-full max-w-6xl space-y-2' ref={topRef}>
			<UpsertForm defaultValues={data} topRef={topRef} />
		</section>
	);
};
