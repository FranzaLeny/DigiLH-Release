'use client';

import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { PageLoading } from '@/shared/components/ui/loading';
import { useGetPerjalananDinasDetail } from '../../hooks';
import { getPerjalananDinasActions } from '../../service';
import { PreviewContainer } from '../common/preview-container';

export const PerjalananDinasViewPage = ({ isModal: _isModal }: { isModal?: boolean } = {}) => {
	const { perjalananDinasId: id } = useParams<{ perjalananDinasId: string }>();
	const { user, isPending } = useSessionContext();
	const { data, isFetching } = useGetPerjalananDinasDetail(id);

	if (isPending || isFetching) return <PageLoading />;

	const actions = getPerjalananDinasActions({
		status: data?.status,
		userRole: user?.role,
		withSpd: data?.withSpd,
		spdStatus: data?.spdStatus,
		createdBy: data?.createdBy,
		userId: user?.id
	});

	const hasAccess = actions.has('view');
	if (!data || !hasAccess) return notFound();

	return (
		<PreviewContainer
			canCancel={actions.has('cancel')}
			canEdit={actions.has('edit')}
			canPending={actions.has('pending')}
			data={data}
		/>
	);
};
