'use client';

import dynamic from 'next/dynamic';
import { useParams } from 'next/navigation';

import { useGetRkaSubGiatDetail } from '@/features/perencanaan/rka-sub-kegiatan/hooks';
import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { Alert, AlertDescription } from '@/shared/components/ui/shadcn/alert';
import { TITLES } from '../../constants';
import { getRkaSubGiatRinciActions, getRkaSubGiatRinciLockState } from '../../service';
import { RkaSubGiatRinciUpsertForm } from '../form/upsert';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

export const RkaSubGiatRinciCreatePage = ({ isModal }: { isModal?: boolean }) => {
	const { rkaSubGiatId } = useParams<{ rkaSubGiatId: string }>();
	const { user, isPending } = useSessionContext();
	const { data: subGiat, isLoading } = useGetRkaSubGiatDetail(rkaSubGiatId);

	if (isPending || isLoading) return <PageLoading />;

	const title = TITLES.create;
	const lockState = getRkaSubGiatRinciLockState(subGiat);
	const actions = getRkaSubGiatRinciActions({ subGiat, userRole: user?.role });
	const canCreate = Boolean(subGiat) && !lockState.isLocked && actions.has('create');

	const renderBody = (onClose?: () => void) => {
		if (!subGiat) {
			return (
				<div className='text-muted-foreground p-6 text-center text-sm'>
					Data RKA Sub Kegiatan tidak ditemukan.
				</div>
			);
		}
		if (!canCreate) {
			return (
				<div className='p-6'>
					<Alert variant='destructive'>
						<AlertDescription>
							{lockState.reasonMessage || 'Anda tidak memiliki izin untuk menambah rincian belanja.'}
						</AlertDescription>
					</Alert>
				</div>
			);
		}
		return <RkaSubGiatRinciUpsertForm onClose={onClose} subGiat={subGiat} />;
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
