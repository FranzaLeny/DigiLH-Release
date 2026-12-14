'use client';

import { notFound, useParams } from 'next/navigation';

import { Loading } from '@/shared/components/ui/loading';
import { useGetPengaduanDetail } from '../../hooks';
import { ViewForm } from '../form/view';

export const ViewPage = () => {
	const { pengaduanId } = useParams<{ pengaduanId: string }>();
	const { data, isFetching } = useGetPengaduanDetail(pengaduanId);

	if (isFetching) return <Loading className='absolute z-52' />;
	if (!data) return notFound();

	return <ViewForm data={data} />;
};
