'use client';

import dynamic from 'next/dynamic';

import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { RkaSubGiatForm } from '../form/main';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

export const RkaSubGiatCreatePage = ({ isModal }: { isModal?: boolean }) => {
	const title = 'Tambah RKA Sub Kegiatan';

	if (isModal) {
		return (
			<DialogSection title={title}>{(onClose) => <RkaSubGiatForm onClose={onClose} />}</DialogSection>
		);
	}

	return (
		<FormSection title={title}>
			<RkaSubGiatForm />
		</FormSection>
	);
};
