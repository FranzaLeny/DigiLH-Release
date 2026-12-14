'use client';

import dynamic from 'next/dynamic';
import { useParams } from 'next/navigation';

import { DialogSection } from '@/shared/components/template/dialog-section';
import { PageLoading } from '@/shared/components/ui/loading';
import { useGetRkaSubGiatDetail } from '../../hooks';
import { RkaSubGiatForm } from '../form/main';

const FormSection = dynamic(
	() => import('@/shared/components/template/form-section').then((mod) => mod.FormSection),
	{ ssr: false, loading: () => <PageLoading /> }
);

export const RkaSubGiatEditPage = ({ isModal }: { isModal?: boolean }) => {
	const params = useParams<{ rkaSubGiatId: string }>();
	const { data, isFetching } = useGetRkaSubGiatDetail(params.rkaSubGiatId);

	if (isFetching) return <PageLoading />;

	const title = 'Ubah RKA Sub Kegiatan';

	if (isModal) {
		return (
			<DialogSection title={title}>
				{(onClose) => <RkaSubGiatForm id={params.rkaSubGiatId} initialData={data} onClose={onClose} />}
			</DialogSection>
		);
	}

	return (
		<FormSection title={title}>
			<RkaSubGiatForm id={params.rkaSubGiatId} initialData={data} />
		</FormSection>
	);
};
