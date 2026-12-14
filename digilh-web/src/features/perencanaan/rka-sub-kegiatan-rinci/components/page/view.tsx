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
import { RkaSubGiatRinciViewForm } from '../form/view';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

export const RkaSubGiatRinciViewPage = ({ isModal }: { isModal?: boolean }) => {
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
	if (!actions.has('view')) return notFound();

	const title = TITLES.view;

	const renderBody = (onClose?: () => void) => {
		if (!subGiat || !detail) {
			return (
				<div className='text-muted-foreground p-6 text-center text-sm'>
					Data rincian belanja tidak ditemukan.
				</div>
			);
		}
		return (
			<RkaSubGiatRinciViewForm
				data={detail}
				onClose={onClose}
				subGiat={subGiat}
				userRole={user?.role}
			/>
		);
	};

	if (isModal) {
		return (
			<DialogSection className='sm:max-w-3xl' title={title}>
				{(onClose) => renderBody(onClose)}
			</DialogSection>
		);
	}

	return <FormSection title={title}>{renderBody()}</FormSection>;
};
