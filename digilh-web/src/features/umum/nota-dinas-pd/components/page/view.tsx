'use client';

import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { PageLoading } from '@/shared/components/ui/loading';
import { useGetNotaDinasPdDetail } from '../../hooks';
import { getNotaDinasPdActions } from '../../service';
import { PreviewContainer } from '../common/preview-container';

export const NotaDinasPdViewPage = ({ isModal: _isModal }: { isModal?: boolean } = {}) => {
	const { notaDinasPdId } = useParams<{ notaDinasPdId: string }>();
	const { user, isPending } = useSessionContext();
	const { data, isFetching } = useGetNotaDinasPdDetail(notaDinasPdId);

	if (isPending || isFetching) return <PageLoading />;

	const actions = getNotaDinasPdActions({
		status: data?.status,
		userRole: user?.role,
		userId: user?.id,
		createdBy: data?.createdBy
	});

	if (!data || !actions.has('view')) return notFound();

	return <PreviewContainer actions={actions} data={data} />;
};
