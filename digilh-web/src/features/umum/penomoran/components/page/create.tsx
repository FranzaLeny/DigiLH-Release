'use client';

import dynamic from 'next/dynamic';
import { notFound } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import {
	WC_BULAN_ROMAWI,
	WC_KLASIFIKASI,
	WC_KODE_SKPD,
	WC_NO,
	WC_SIFAT,
	WC_TAHUN
} from '@/shared/constants/surat';
import { TITLES } from '../../constants';
import { getPenomoranActions } from '../../service';
import { CreateForm } from '../form/create';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

const title = TITLES.create;

export const PenomoranCreatePage = ({ isModal }: { isModal?: boolean }) => {
	const { user, isPending, pegawai } = useSessionContext();

	if (isPending) return <PageLoading />;

	const actions = getPenomoranActions({ userRole: user?.role });
	const hasAccess = actions.has('create');

	if (!hasAccess) return notFound();
	const defaultValues = {
		skpdId: pegawai?.skpdId || '',
		template: `${WC_SIFAT}/${WC_KLASIFIKASI}/${WC_KODE_SKPD}/${WC_NO}/${WC_BULAN_ROMAWI}/${WC_TAHUN}`
	};
	if (isModal) {
		return (
			<DialogSection title={title}>
				{(onClose) => <CreateForm defaultValues={defaultValues} onClose={onClose} />}
			</DialogSection>
		);
	}
	return (
		<FormSection title={title}>
			<CreateForm defaultValues={defaultValues} />
		</FormSection>
	);
};
