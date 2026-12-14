'use client';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { PageTransition } from '@/shared/components/template/page-transition';
import { PageLoading } from '@/shared/components/ui/loading';
import { DashboardPegawai } from '../common/dashboard-pegawai';
import { DashboardUmum } from '../common/dashboard-umum';

export const DashboardPage = () => {
	const { pegawai, isFetchingPegawai } = useSessionContext();

	if (isFetchingPegawai) return <PageLoading />;

	if (pegawai) {
		return (
			<PageTransition>
				<DashboardPegawai pegawai={pegawai} />
			</PageTransition>
		);
	}

	return (
		<PageTransition>
			<DashboardUmum />
		</PageTransition>
	);
};
