'use client';

import { Building2Icon, LayersIcon } from 'lucide-react';
import { notFound } from 'next/navigation';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { PageLoading } from '@/shared/components/ui/loading';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/shadcn/tabs';
import { TITLES } from '../../constants';
import { useGetOrganisasi } from '../../hooks';
import { getOrganisasiActions } from '../../service';
import { SubOrganisasiTable } from '../common/sub-organisasi-table';
import { OrganisasiUpsertForm } from '../form/organisasi-upsert-form';

export const OrganisasiPage = () => {
	const { user, isPending } = useSessionContext();
	const { data, isFetching } = useGetOrganisasi();

	if (isPending || isFetching) return <PageLoading />;

	const actions = getOrganisasiActions({ userRole: user?.role });
	if (!actions.has('view')) return notFound();

	if (!data) return notFound();

	return (
		<div className='layout-content mx-auto w-full space-y-6 py-6'>
			<div className='flex flex-col gap-1'>
				<h1 className='text-foreground text-2xl font-bold tracking-tight sm:text-3xl'>
					{TITLES.profil}
				</h1>
				<p className='text-muted-foreground text-sm'>
					Kelola profil resmi pemerintah daerah, kontak siaga, lokasi kantor, dan struktur bidang
					kedinasan.
				</p>
			</div>

			<Tabs defaultValue='profil'>
				<TabsList className='mb-4'>
					<TabsTrigger value='profil'>
						<Building2Icon className='mr-1.5 size-4' />
						Profil Instansi & Branding
					</TabsTrigger>
					<TabsTrigger value='bidang'>
						<LayersIcon className='mr-1.5 size-4' />
						Struktur Bidang ({data.subOrganisasi?.length ?? 0})
					</TabsTrigger>
				</TabsList>

				<TabsContent value='profil'>
					{actions.has('edit') ? (
						<OrganisasiUpsertForm data={data} />
					) : (
						<p className='text-muted-foreground text-sm'>
							Anda hanya memiliki akses lihat untuk profil instansi.
						</p>
					)}
				</TabsContent>

				<TabsContent value='bidang'>
					<SubOrganisasiTable items={data.subOrganisasi || []} />
				</TabsContent>
			</Tabs>
		</div>
	);
};
