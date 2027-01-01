'use client';

import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { useGetPresensiHariLiburDetail } from '../../hooks';
import { getPresensiHariLiburActions } from '../../service';
import { HariLiburConfirmForm } from '../form/hari-libur-confirm';

export const PresensiHariLiburConfirmPage = ({
	isModal,
	onClose
}: {
	isModal?: boolean;
	onClose?: () => void;
}) => {
	const { hariLiburId, action } = useParams<{ hariLiburId: string; action?: string }>();
	const { user, isPending } = useSessionContext();

	const actions = getPresensiHariLiburActions({ userRole: user?.role });
	const hasAccess = (!action || action === 'delete') && actions.has('delete');

	const { data: hariLiburData, isFetching } = useGetPresensiHariLiburDetail(hariLiburId);

	if (isPending || isFetching) {
		return <PageLoading />;
	}

	if (!hariLiburData || !hasAccess) {
		return notFound();
	}

	return (
		<DialogSection
			className='sm:max-w-lg'
			isAlert
			isIntercept={isModal ?? false}
			title='Hapus Hari Libur'
		>
			{(dialogClose) => <HariLiburConfirmForm data={hariLiburData} onClose={onClose ?? dialogClose} />}
		</DialogSection>
	);
};

export default PresensiHariLiburConfirmPage;
