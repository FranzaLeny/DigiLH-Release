'use client';

import dynamic from 'next/dynamic';

import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { CreateForm } from '../form/create';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

const title = TITLES.create;

export const PangkatGolonganCreatePage = ({ isModal }: { isModal?: boolean }) => {
	if (isModal) {
		return (
			<DialogSection title={title}>{(onClose) => <CreateForm onClose={onClose} />}</DialogSection>
		);
	}
	return (
		<FormSection title={title}>
			<CreateForm />
		</FormSection>
	);
};
