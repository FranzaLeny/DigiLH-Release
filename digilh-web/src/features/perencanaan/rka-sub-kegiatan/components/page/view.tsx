'use client';

import dynamic from 'next/dynamic';
import { useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useGetRkaSubGiatDetail } from '../../hooks';
import { getRkaSubGiatActions } from '../../service';
import { ViewForm } from '../form/view';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

export const RkaSubGiatViewPage = ({ isModal }: { isModal?: boolean }) => {
	const params = useParams<{ rkaSubGiatId: string }>();
	const { user, isPending } = useSessionContext();
	const { data: rkaSubGiat, isFetching } = useGetRkaSubGiatDetail(params.rkaSubGiatId);
	const actions = getRkaSubGiatActions({
		kunciBl: rkaSubGiat?.kunciBl,
		kunciBlRinci: rkaSubGiat?.kunciBlRinci,
		userRole: user?.role
	});
	const hasAccess = actions.has('view');

	if (isPending || isFetching) return <PageLoading />;

	if (!hasAccess || !rkaSubGiat) return <div>Akses ditolak atau Data tidak ditemukan</div>;

	if (isModal) {
		return (
			<DialogSection title={TITLES.view}>
				{(onClose) => <ViewForm data={rkaSubGiat} onClose={onClose} />}
			</DialogSection>
		);
	}
	return (
		<FormSection title={TITLES.view}>
			<ViewForm data={rkaSubGiat} />
		</FormSection>
	);
};
