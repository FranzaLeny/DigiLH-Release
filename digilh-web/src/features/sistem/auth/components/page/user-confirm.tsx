'use client';

import { useQuery } from '@tanstack/react-query';
import { notFound, useParams } from 'next/navigation';

import { getUser, getUserActions } from '@/features/sistem/auth/service';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { QUERY_KEYS } from '../../constants';
import { useSessionContext } from '../../providers/session-provider';
import type { AuthUser } from '../../types';
import { type Action, actionConfigs, ConfirmForm } from '../form/user-confirm';

export const UserConfirmPage = ({ isModal }: { isModal?: boolean }) => {
	const { userId, userAction } = useParams<{ userId: string; userAction: Action }>();
	const { user, isPending } = useSessionContext();
	const actions = getUserActions({ userRole: user?.role });
	const config = actionConfigs[userAction];

	const { data, isFetching } = useQuery({
		queryKey: QUERY_KEYS.userDetail(userId),
		queryFn: () => getUser({ query: { id: userId } }).then((res) => res.data as AuthUser),
		enabled: Boolean(config && actions.has(userAction))
	});

	if (isPending || isFetching) return <PageLoading />;

	if (!config || !actions.has(userAction) || !data) return notFound();

	const title = config.title || 'Konfirmasi User';

	return (
		<DialogSection
			className='sm:max-w-lg'
			isAlert={userAction === 'delete'}
			isIntercept={isModal ?? false}
			title={title}
		>
			{(onClose) => <ConfirmForm action={userAction} data={data} onClose={onClose} />}
		</DialogSection>
	);
};
