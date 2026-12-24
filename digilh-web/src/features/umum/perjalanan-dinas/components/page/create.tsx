'use client';

import { notFound, useSearchParams } from 'next/navigation';
import { useRef } from 'react';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { PageLoading } from '@/shared/components/ui/loading';
import { getPerjalananDinasActions } from '../../service';
import { UpsertForm } from '../form/upsert';

export const PerjalananDinasCreatePage = ({ isModal: _isModal }: { isModal?: boolean } = {}) => {
	const { user, pegawai, isPending, isFetchingPegawai } = useSessionContext();
	const searchParams = useSearchParams();
	const topRef = useRef<HTMLDivElement>(null);
	if (isPending || isFetchingPegawai) return <PageLoading />;

	const actions = getPerjalananDinasActions({ userRole: user?.role });
	const hasAccess = actions.has('create');

	if (!hasAccess) return notFound();

	const initialNotaDinasPdId = searchParams.get('notaDinasPdId');
	const initialUseAi = searchParams.get('ai') === 'true';

	return (
		<section className='mx-auto h-fit w-full max-w-6xl space-y-2' ref={topRef}>
			<UpsertForm
				defaultValues={{ skpdId: pegawai?.skpdId }}
				initialNotaDinasPdId={initialNotaDinasPdId}
				initialUseAi={initialUseAi}
				topRef={topRef}
			/>
		</section>
	);
};
