'use client';

import dynamic from 'next/dynamic';
import { useParams, useRouter } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { useGetRkaSkpdDetail } from '../../hooks';
import { getRkaSkpdActions } from '../../service';
import { RkaSkpdAssignTapdForm } from '../form/assign-tapd-form';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

export const RkaSkpdAssignTapdPage = ({ isModal }: { isModal?: boolean }) => {
	const { rkaSkpdId } = useParams<{ rkaSkpdId: string }>();
	const { back } = useRouter();
	const { user, isPending } = useSessionContext();
	const { data: skpdData, isFetching } = useGetRkaSkpdDetail(rkaSkpdId);

	const actions = getRkaSkpdActions({ userRole: user?.role });
	const hasAccess = actions.has('assign-tapd') || actions.has('edit');

	if (isPending || isFetching) return <PageLoading />;

	if (!hasAccess || !skpdData) return <div>Akses ditolak atau Data tidak ditemukan</div>;

	const handleClose = () => back();

	if (isModal) {
		return (
			<DialogSection title='Petakan TAPD ke SKPD'>
				{(onClose) => <RkaSkpdAssignTapdForm data={skpdData} onClose={onClose} />}
			</DialogSection>
		);
	}

	return (
		<FormSection title='Petakan TAPD ke SKPD'>
			<RkaSkpdAssignTapdForm data={skpdData} onClose={handleClose} />
		</FormSection>
	);
};
