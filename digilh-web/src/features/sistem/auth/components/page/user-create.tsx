'use client';

import dynamic from 'next/dynamic';

import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { UserCreateForm } from '../form/user-create';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

const title = TITLES.create;

export const UserCreatePage = ({ isModal }: { isModal?: boolean }) => {
	if (isModal) {
		return (
			<DialogSection title={title}>{(onClose) => <UserCreateForm onClose={onClose} />}</DialogSection>
		);
	}
	return (
		<FormSection title={title}>
			<UserCreateForm />
		</FormSection>
	);
};
