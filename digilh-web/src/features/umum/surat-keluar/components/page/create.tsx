'use client';

import dynamic from 'next/dynamic';
import { notFound } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { getSuratKeluarActions } from '../../service';
import { CreateForm } from '../form/create';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

const title = TITLES.create;

export const SuratKeluarCreatePage = ({ isModal }: { isModal?: boolean }) => {
	const { user, pegawai, isFetchingPegawai, isPending } = useSessionContext();

	if (isPending || isFetchingPegawai) return <PageLoading />;

	const actions = getSuratKeluarActions({ userRole: user?.role });
	const hasAccess = actions.has('create');

	if (!hasAccess) return notFound();

	if (isModal) {
		return (
			<DialogSection title={title}>
				{(onClose) => <CreateForm defaultValues={{ skpdId: pegawai?.skpdId }} onClose={onClose} />}
			</DialogSection>
		);
	}
	return (
		<FormSection title={title}>
			<CreateForm defaultValues={{ skpdId: pegawai?.skpdId }} />
		</FormSection>
	);
};
