'use client';

import dynamic from 'next/dynamic';
import { notFound } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { useGetSkpdDetail } from '@/features/umum/skpd/hooks';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { getSuratMasukActions } from '../../service';
import { CreateForm } from '../form/create';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

const title = TITLES.create;

export const SuratMasukCreatePage = ({ isModal }: { isModal?: boolean }) => {
	const { user, pegawai, isFetchingPegawai, isPending } = useSessionContext();
	const { data: skpdDefault, isFetching: isFetchingSkpd } = useGetSkpdDetail('default', {
		enabled: !pegawai?.skpdId && !isFetchingPegawai
	});

	if (isPending || isFetchingPegawai || isFetchingSkpd) return <PageLoading />;

	const actions = getSuratMasukActions({ userRole: user?.role });
	if (!actions.has('create')) return notFound();

	const defaultSkpdId = pegawai?.skpdId || skpdDefault?.id;
	const defaultNamaSkpd = pegawai?.namaSkpd || skpdDefault?.nama;
	const defaultPegawaiId = pegawai?.id ?? null;
	const defaultNamaPenerima = pegawai?.nama ?? null;

	if (isModal) {
		return (
			<DialogSection className='sm:max-w-2xl' title={title}>
				{(onClose) => (
					<CreateForm
						defaultValues={{
							skpdId: defaultSkpdId,
							namaSkpd: defaultNamaSkpd,
							pegawaiId: defaultPegawaiId,
							namaPenerima: defaultNamaPenerima
						}}
						onClose={onClose}
					/>
				)}
			</DialogSection>
		);
	}
	return (
		<FormSection title={title}>
			<CreateForm
				defaultValues={{
					skpdId: defaultSkpdId,
					namaSkpd: defaultNamaSkpd,
					pegawaiId: defaultPegawaiId,
					namaPenerima: defaultNamaPenerima
				}}
			/>
		</FormSection>
	);
};
