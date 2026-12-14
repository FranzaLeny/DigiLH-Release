'use client';

import dynamic from 'next/dynamic';
import { useSearchParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { STATUS } from '@/shared/constants/status';
import { TITLES } from '../../constants';
import { useGetRkaJadwalDetail } from '../../hooks';
import { getRkaJadwalActions } from '../../service';
import { RkaJadwalForm } from '../form/main';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

export const RkaJadwalCreatePage = ({ isModal }: { isModal?: boolean }) => {
	const searchParams = useSearchParams();
	const copyFromId = searchParams.get('copyFrom');

	const { user, isPending } = useSessionContext();
	const { data: copyData, isFetching: isFetchingCopy } = useGetRkaJadwalDetail(copyFromId || '');

	if (isPending || (isFetchingCopy && copyFromId)) return <PageLoading />;

	const actions = getRkaJadwalActions({ userRole: user?.role });
	const hasAccess = actions.has('create');

	if (!hasAccess) return <div>Akses ditolak</div>;

	const title = copyFromId ? TITLES.copy : TITLES.create;
	const defaultValues = copyData ? { ...copyData, id: undefined, status: STATUS.DRAFT } : undefined;

	if (isModal) {
		return (
			<DialogSection title={title}>
				{(onClose) => <RkaJadwalForm data={defaultValues} onClose={onClose} />}
			</DialogSection>
		);
	}
	return (
		<FormSection title={title}>
			<RkaJadwalForm data={defaultValues} />
		</FormSection>
	);
};
