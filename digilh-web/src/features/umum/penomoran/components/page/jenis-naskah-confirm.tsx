'use client';

import { notFound, useParams } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { JENIS_NASKAH_TITLES } from '../../constants';
import { useGetJenisNaskahDetail } from '../../hooks';
import { getJenisNaskahActions } from '../../service';
import {
	type JenisNaskahConfirmAction,
	JenisNaskahConfirmForm,
	jenisNaskahActionConfigs
} from '../form/jenis-naskah-confirm';

export const JenisNaskahConfirmPage = ({ isModal }: { isModal?: boolean }) => {
	const { jenisNaskahId, jenisNaskahAction } = useParams<{
		jenisNaskahId: string;
		jenisNaskahAction: JenisNaskahConfirmAction;
	}>();

	const { data, isFetching } = useGetJenisNaskahDetail(jenisNaskahId);
	const { user, isPending } = useSessionContext();

	if (isPending || isFetching) return <PageLoading />;

	const actions = getJenisNaskahActions({ status: data?.status, userRole: user?.role });
	const hasAccess = jenisNaskahAction in jenisNaskahActionConfigs && actions.has(jenisNaskahAction);

	if (!data || !hasAccess) return notFound();

	const title =
		jenisNaskahActionConfigs[jenisNaskahAction]?.title ||
		JENIS_NASKAH_TITLES[jenisNaskahAction as keyof typeof JENIS_NASKAH_TITLES] ||
		JENIS_NASKAH_TITLES.confirm;

	return (
		<DialogSection
			className='sm:max-w-lg'
			isAlert={jenisNaskahAction === 'delete'}
			isIntercept={isModal ?? false}
			title={title}
		>
			{(onClose) => (
				<JenisNaskahConfirmForm action={jenisNaskahAction} data={data} onClose={onClose} />
			)}
		</DialogSection>
	);
};
