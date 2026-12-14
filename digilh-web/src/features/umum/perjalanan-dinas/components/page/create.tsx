'use client';

import { notFound } from 'next/navigation';
import { useRef } from 'react';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { PageLoading } from '@/shared/components/ui/loading';
import { getPerjalananDinasActions } from '../../service';
import { UpsertForm } from '../form/upsert';

export const PerjalananDinasCreatePage = ({ isModal: _isModal }: { isModal?: boolean } = {}) => {
	const { user, pegawai, isPending, isFetchingPegawai } = useSessionContext();
	const topRef = useRef<HTMLDivElement>(null);
	if (isPending || isFetchingPegawai) return <PageLoading />;

	const actions = getPerjalananDinasActions({ userRole: user?.role });
	const hasAccess = actions.has('create');

	if (!hasAccess) return notFound();

	return (
		<section className='mx-auto h-fit w-full max-w-6xl space-y-2' ref={topRef}>
			<UpsertForm defaultValues={{ skpdId: pegawai?.skpdId }} topRef={topRef} />
		</section>
	);
};
