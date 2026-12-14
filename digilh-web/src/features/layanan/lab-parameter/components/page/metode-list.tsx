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
import { MetodeTable } from '../common/metode-table';

export const LabMetodeListPage = () => {
	const { parameterId } = useParams<{ parameterId: string }>();
	const searchParams = useSearchParams();
	const { data: parameter, isFetching, refetch } = useLabParameterDetail(parameterId);
	const { user, isPending } = useSessionContext();

	const actions = getLabParameterActions({ status: parameter?.status, userRole: user?.role });
	const hasAccess = actions.has('metode') || actions.has('view');
	const items = useMemo(() => {
		if (!parameter) return [];
		const searchTerm = searchParams.get('search')?.toLowerCase() || '';
		return (
			parameter.metode?.filter((item) => item.namaMetode.toLowerCase().includes(searchTerm)) || []
		);
	}, [searchParams, parameter]);
	if (isPending || isFetching) return <PageLoading />;

	if (!hasAccess || !parameter) return notFound();

	const title = `Metode ${parameter?.namaParameter}`;
	const canCreateMetode = actions.has('create');

	return (
		<>
			<TableActionSection onRefetch={refetch} showCreateButton={canCreateMetode}>
				<Button nativeButton={false} render={<Link href={`${PATHNAME}`} />} variant='destructive'>
					Kembali
				</Button>
			</TableActionSection>

			<MetodeTable items={items} parameterId={parameter.id} permissions={actions} title={title} />
		</>
	);
};
