'use client';

import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { usePermohonanDetail } from '../../hooks';
import { getLabPermohonanActions } from '../../service';
import { ConfirmForm } from '../form/confirm';

export const PermohonanConfirmPage = ({ isModal }: { isModal?: boolean }) => {
	const { user, isPending } = useSessionContext();
	const { labPermohonanId, action } = useParams<{ labPermohonanId: string; action: string }>();

	const { data, isLoading } = usePermohonanDetail(labPermohonanId, {
		enabled: Boolean(labPermohonanId)
	});

	if (isPending || isLoading) return <PageLoading />;
	if (!data || action !== 'delete') return notFound();

	const actions = getLabPermohonanActions({ status: data.status, userRole: user?.role });
	const canExecute = actions.has('delete');

	if (!canExecute) return notFound();

	const title = TITLES.delete;

	return (
		<DialogSection className='sm:max-w-lg' isAlert isIntercept={isModal ?? false} title={title}>
			{(onClose) => (
				<ConfirmForm action={action} canExecute={canExecute} defaultValues={data} onClose={onClose} />
			)}
		</DialogSection>
	);
};
