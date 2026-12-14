'use client';

import { notFound, useParams, useSearchParams } from 'next/navigation';
import { useMemo } from 'react';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { Link } from '@/shared/components/ui/link';
import { PageLoading } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { TableActionSection } from '@/shared/components/ui/table-data';
import { PATHNAME } from '../../constants';
import { useLabParameterDetail } from '../../hooks';
import { getLabParameterActions } from '../../service';
import { BakuMutuTable } from '../common/baku-mutu-table';

export const LabBakuMutuListPage = () => {
	const { parameterId } = useParams<{ parameterId: string }>();
	const searchParams = useSearchParams();
	const { data: parameter, isFetching, refetch } = useLabParameterDetail(parameterId);
	const { user, isPending } = useSessionContext();

	const actions = getLabParameterActions({ status: parameter?.status, userRole: user?.role });
	const hasAccess = actions.has('bakuMutu') || actions.has('view');
	const items = useMemo(() => {
		if (!parameter) return [];
		const searchTerm = searchParams.get('search')?.toLowerCase() || '';
		return (
			parameter.bakuMutu?.filter((item) => {
				const regulasi = item.nomorRegulasi?.toLowerCase() || '';
				const bakuMutu = item.bakuMutu?.toLowerCase() || '';
				const ket = item.keterangan?.toLowerCase() || '';
				return (
					regulasi.includes(searchTerm) || bakuMutu.includes(searchTerm) || ket.includes(searchTerm)
				);
			}) || []
		);
	}, [searchParams, parameter]);

	if (isPending || isFetching) return <PageLoading />;

	if (!hasAccess || !parameter) return notFound();

	const title = `Baku Mutu ${parameter.namaParameter}`;
	const canCreateBakuMutu = actions.has('create');

	return (
		<>
			<TableActionSection onRefetch={refetch} showCreateButton={canCreateBakuMutu}>
				<Button nativeButton={false} render={<Link href={`${PATHNAME}`} />} variant='destructive'>
					Kembali
				</Button>
			</TableActionSection>

			<BakuMutuTable
				items={items}
				parameterId={parameter.id}
				permissions={actions}
				satuan={parameter.satuan}
				title={title}
			/>
		</>
	);
};
