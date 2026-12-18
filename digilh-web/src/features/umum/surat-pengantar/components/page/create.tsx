'use client';

import dynamic from 'next/dynamic';
import { notFound } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { getSuratPengantarActions } from '../../service';
import { CreateForm } from '../form/create';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

const title = TITLES.create;

export const SuratPengantarCreatePage = ({ isModal }: { isModal?: boolean }) => {
	const { user, pegawai, isFetchingPegawai, isPending } = useSessionContext();

	if (isPending || isFetchingPegawai) return <PageLoading />;

	const actions = getSuratPengantarActions({ userRole: user?.role });
	if (!actions.has('create')) return notFound();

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
