'use client';

import dynamic from 'next/dynamic';
import { notFound, useParams, useRouter } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { PageLoading } from '@/shared/components/ui/loading';
import { useGetPresensiPengaturanPegawai } from '../../hooks';
import { getPresensiPengaturanActions } from '../../service';
import { PengaturanPegawaiForm } from '../form/pengaturan-pegawai-form';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

export const PresensiPengaturanPegawaiPage = () => {
	const { pengaturanId } = useParams<{ pengaturanId: string }>();
	const { back } = useRouter();
	const { user, isPending } = useSessionContext();

	const { data, isFetching } = useGetPresensiPengaturanPegawai(pengaturanId);

	if (isPending || isFetching) {
		return <PageLoading />;
	}

	const actions = getPresensiPengaturanActions({ userRole: user?.role, status: data?.status });
	if (!data || !actions.has('editSettings')) {
		return notFound();
	}

	return (
		<FormSection
			className='max-w-full'
			status={data.status}
			title={`Pengaturan Anggota - ${data.skpd?.nama ?? '-'}`}
		>
			<PengaturanPegawaiForm
				initialPegawai={data.presensiPegawai || []}
				onClose={() => back()}
				pengaturanId={pengaturanId}
				skpdId={data.skpdId}
			/>
		</FormSection>
	);
};

export default PresensiPengaturanPegawaiPage;
