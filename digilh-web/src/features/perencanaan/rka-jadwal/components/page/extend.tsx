'use client';

import dynamic from 'next/dynamic';
import { useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useGetRkaJadwalDetail } from '../../hooks';
import { getRkaJadwalActions } from '../../service';
import { RkaJadwalExtendForm } from '../form/extend';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

export const RkaJadwalExtendPage = ({ isModal }: { isModal?: boolean }) => {
	const { rkaJadwalId } = useParams<{ rkaJadwalId: string }>();
	const { user, isPending } = useSessionContext();
	const { data: rkaJadwal, isFetching } = useGetRkaJadwalDetail(rkaJadwalId);

	const actions = getRkaJadwalActions({ status: rkaJadwal?.status, userRole: user?.role });
	const hasAccess = actions.has('extend');

	if (isPending || isFetching) return <PageLoading />;

	if (!hasAccess || !rkaJadwal) return <div>Akses ditolak atau Data tidak ditemukan</div>;

	if (isModal) {
		return (
			<DialogSection title={TITLES.extend}>
				{(onClose) => <RkaJadwalExtendForm data={rkaJadwal} onClose={onClose} />}
			</DialogSection>
		);
	}
	return (
		<FormSection title={TITLES.extend}>
			<RkaJadwalExtendForm data={rkaJadwal} />
		</FormSection>
	);
};
