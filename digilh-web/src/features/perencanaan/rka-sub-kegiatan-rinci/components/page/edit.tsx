'use client';

import dynamic from 'next/dynamic';
import { useParams } from 'next/navigation';

import { useGetRkaSubGiatDetail } from '@/features/perencanaan/rka-sub-kegiatan/hooks';
import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { Alert, AlertDescription } from '@/shared/components/ui/shadcn/alert';
import { TITLES } from '../../constants';
import { useGetRkaSubGiatRinciDetail } from '../../hooks';
import { getRkaSubGiatRinciActions, getRkaSubGiatRinciLockState } from '../../service';
import { RkaSubGiatRinciUpsertForm } from '../form/upsert';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);
export const RkaSubGiatRinciEditPage = ({ isModal }: { isModal?: boolean }) => {
	const { rkaSubGiatId, rkaSubGiatRinciId } = useParams<{
		rkaSubGiatId: string;
		rkaSubGiatRinciId: string;
	}>();
	const { user, isPending } = useSessionContext();

	const { data: subGiat, isLoading: isLoadingSubGiat } = useGetRkaSubGiatDetail(rkaSubGiatId);
	const { data: detail, isLoading: isLoadingDetail } =
		useGetRkaSubGiatRinciDetail(rkaSubGiatRinciId);

	if (isPending || isLoadingSubGiat || isLoadingDetail) return <PageLoading />;

	const title = TITLES.edit;
	const lockState = getRkaSubGiatRinciLockState(subGiat);
	const actions = getRkaSubGiatRinciActions({ subGiat, item: detail, userRole: user?.role });
	const canEdit = Boolean(subGiat && detail) && !lockState.isLocked && actions.has('edit');

	const renderBody = (onClose?: () => void) => {
		if (!subGiat || !detail) {
			return (
				<div className='text-muted-foreground p-6 text-center text-sm'>
					Data rincian belanja tidak ditemukan.
				</div>
			);
		}
		if (!canEdit) {
			return (
				<div className='p-6'>
					<Alert variant='destructive'>
						<AlertDescription>
							{lockState.reasonMessage || 'Anda tidak memiliki izin untuk mengubah rincian belanja.'}
						</AlertDescription>
					</Alert>
				</div>
			);
		}
		return <RkaSubGiatRinciUpsertForm detail={detail} onClose={onClose} subGiat={subGiat} />;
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
