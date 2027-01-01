'use client';

import { useQuery } from '@tanstack/react-query';
import dynamic from 'next/dynamic';
import { notFound, useParams } from 'next/navigation';

import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { QUERY_KEYS, TITLES } from '../../constants';
import { getUser } from '../../service';
import type { AuthUser } from '../../types';
import { UserEditForm } from '../form/user-edit';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

const title = TITLES.edit;

export const UserEditPage = ({ isModal }: { isModal?: boolean }) => {
	const { userId } = useParams<{ userId: string }>();

	const { data, isFetching } = useQuery({
		queryKey: QUERY_KEYS.userDetail(userId),
		queryFn: () => getUser({ query: { id: userId } }).then((res) => res.data as AuthUser)
	});

	if (isFetching) return <PageLoading />;

	if (!data) return notFound();

	if (isModal) {
		return (
			<DialogSection title={title}>
				{(onClose) => <UserEditForm data={data} onClose={onClose} />}
			</DialogSection>
		);
	}
	return (
		<FormSection title={title}>
			<UserEditForm data={data} key={userId} />
		</FormSection>
	);
};
