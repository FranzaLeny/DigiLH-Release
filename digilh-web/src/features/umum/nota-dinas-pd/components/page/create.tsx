'use client';

import { notFound, useSearchParams } from 'next/navigation';
import { useRef } from 'react';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { useGetSkpdDetail } from '@/features/umum/skpd/hooks';
import { PageLoading } from '@/shared/components/ui/loading';
import { useTahun } from '@/shared/hooks/use-tahun';
import { getNotaDinasPdActions } from '../../service';
import { UpsertForm } from '../form/upsert';

export const NotaDinasPdCreatePage = ({ isModal: _isModal }: { isModal?: boolean } = {}) => {
	const { user, pegawai, isFetchingPegawai, isPending } = useSessionContext();
	const { tahun } = useTahun();
	const searchParams = useSearchParams();
	const topRef = useRef<HTMLDivElement>(null);
	const { data: skpdDefault, isLoading: isLoadingDefault } = useGetSkpdDetail('default', {
		enabled: !pegawai?.skpdId && !isFetchingPegawai
	});

	if (isPending || isFetchingPegawai || isLoadingDefault) return <PageLoading />;

	const actions = getNotaDinasPdActions({ userRole: user?.role });
	if (!actions.has('create')) return notFound();

	const skpdId = pegawai?.skpdId || skpdDefault?.id || '';
	const namaSkpd = skpdDefault?.nama || 'Dinas Lingkungan Hidup';
	const initialPerjalananDinasId = searchParams.get('perjalananDinasId');
	const initialUseAi = searchParams.get('ai') === 'true';

	return (
		<section className='mx-auto h-fit w-full max-w-6xl space-y-2' ref={topRef}>
			<UpsertForm
				fallback={{ skpdId, namaSkpd, tahun }}
				initialPerjalananDinasId={initialPerjalananDinasId}
				initialUseAi={initialUseAi}
				topRef={topRef}
			/>
		</section>
	);
};
