'use client';

import dynamic from 'next/dynamic';
import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { TITLES } from '../../constants';
import { useGetPerjalananDinasDetail } from '../../hooks';
import { getPerjalananDinasActions } from '../../service';
import { LaporanForm } from '../form/laporan';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

const title = TITLES.laporan;

export const PerjalananDinasLaporanPage = ({ isModal }: { isModal?: boolean }) => {
	const { perjalananDinasId } = useParams<{ perjalananDinasId: string }>();
	const { user, isPending } = useSessionContext();
	const { data, isFetching } = useGetPerjalananDinasDetail(perjalananDinasId);

	if (isPending || isFetching) return <PageLoading />;

	const actions = getPerjalananDinasActions({
		status: data?.status,
		userRole: user?.role,
		withSpd: data?.withSpd,
		spdStatus: data?.spdStatus,
		userId: user?.id,
		createdBy: data?.createdBy
	});

	const hasAccess = actions.has('laporan');

	if (!data || !hasAccess) return notFound();

	if (isModal) {
		return (
			<DialogSection className='sm:max-w-2xl' title={title}>
				{(onClose) => <LaporanForm data={data} isModal={true} onClose={onClose} />}
			</DialogSection>
		);
	}

	return (
		<FormSection className='max-w-3xl' title={title}>
			<LaporanForm data={data} isModal={false} />
		</FormSection>
	);
};
