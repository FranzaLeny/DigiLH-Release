'use client';

import { notFound, useParams } from 'next/navigation';
import { useRef } from 'react';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { PageLoading } from '@/shared/components/ui/loading';
import { STATUS_PERJALANAN_DINAS } from '../../constants';
import { useGetPerjalananDinasDetail } from '../../hooks';
import { getPerjalananDinasActions } from '../../service';
import { UpsertForm } from '../form/upsert';

export const PerjalananDinasCopyPage = ({ isModal: _isModal }: { isModal?: boolean } = {}) => {
	const { perjalananDinasId: id } = useParams<{ perjalananDinasId: string }>();
	const { user, pegawai, isPending, isFetchingPegawai } = useSessionContext();
	const { data, isFetching: isFetchingDetail } = useGetPerjalananDinasDetail(id);
	const topRef = useRef<HTMLDivElement>(null);
	if (isPending || isFetchingPegawai || isFetchingDetail) return <PageLoading />;

	const actions = getPerjalananDinasActions({
		userRole: user?.role,
		status: data?.status,
		withSpd: data?.withSpd,
		spdStatus: data?.spdStatus,
		userId: user?.id,
		createdBy: data?.createdBy
	});
	const hasAccess = actions.has('copy');

	if (!hasAccess || !data) return notFound();

	const {
		id: _,
		noUrut: __,
		spdNoUrut: ___,
		status: ____,
		spdStatus: _____,
		penomoran: ____________,
		spdPenomoran: _____________,
		createdAt: ________,
		updatedAt: _________,
		createdBy: __________,
		updatedBy: ___________,
		...rest
	} = data;

	return (
		<section className='mx-auto h-fit w-full max-w-6xl space-y-2' ref={topRef}>
			<UpsertForm
				defaultValues={{
					...rest,
					skpdId: data.skpdId || pegawai?.skpdId,
					status: STATUS_PERJALANAN_DINAS[0],
					spdStatus: STATUS_PERJALANAN_DINAS[0],
					noUrut: 0,
					spdNoUrut: 0
				}}
				topRef={topRef}
			/>
		</section>
	);
};
