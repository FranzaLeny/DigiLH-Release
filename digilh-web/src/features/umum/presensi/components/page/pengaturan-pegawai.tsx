'use client';

import { notFound, useParams, useRouter } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { FormSection } from '@/shared/components/template/form-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { useGetPresensiPengaturanPegawai } from '../../hooks';
import { getPresensiPengaturanActions } from '../../service';
import { PengaturanPegawaiForm } from '../form/pengaturan-pegawai-form';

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
