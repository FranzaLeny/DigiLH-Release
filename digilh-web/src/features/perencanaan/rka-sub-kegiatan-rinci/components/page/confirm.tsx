'use client';

import dynamic from 'next/dynamic';
import { notFound, useParams } from 'next/navigation';

import { useGetRkaSubGiatDetail } from '@/features/perencanaan/rka-sub-kegiatan/hooks';
import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useGetRkaSubGiatRinciDetail } from '../../hooks';
import { getRkaSubGiatRinciActions } from '../../service';
import { RkaSubGiatRinciConfirmForm } from '../form/confirm';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

export const RkaSubGiatRinciConfirmPage = ({ isModal }: { isModal?: boolean }) => {
	const { rkaSubGiatId, rkaSubGiatRinciId } = useParams<{
		rkaSubGiatId: string;
		rkaSubGiatRinciId: string;
	}>();
	const { user, isPending } = useSessionContext();

	const { data: subGiat, isLoading: isLoadingSubGiat } = useGetRkaSubGiatDetail(rkaSubGiatId);
	const { data: detail, isLoading: isLoadingDetail } =
		useGetRkaSubGiatRinciDetail(rkaSubGiatRinciId);

	if (isPending || isLoadingSubGiat || isLoadingDetail) return <PageLoading />;

	const actions = getRkaSubGiatRinciActions({ subGiat, item: detail, userRole: user?.role });
	if (!actions.has('delete')) return notFound();

	const title = TITLES.delete;

	const renderBody = (onClose?: () => void) => {
		if (!subGiat || !detail) {
			return (
				<div className='text-muted-foreground p-6 text-center text-sm'>
					Data rincian belanja tidak ditemukan.
				</div>
			);
		}
		return <RkaSubGiatRinciConfirmForm data={detail} onClose={onClose} subGiat={subGiat} />;
	};

	if (isModal) {
		return (
			<DialogSection isAlert isIntercept={isModal ?? false} title={title}>
				{(onClose) => renderBody(onClose)}
			</DialogSection>
		);
	}

	return <FormSection title={title}>{renderBody()}</FormSection>;
};
