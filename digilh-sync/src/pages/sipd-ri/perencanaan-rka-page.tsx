import { FileSpreadsheetIcon, Loader2Icon, RefreshCwIcon, ShieldCheckIcon } from 'lucide-react';
import type React from 'react';

import { SyncEntityCard } from '@/components/modules/sipd-ri/sync-entity-card';
import { Badge } from '@/components/ui/shadcn/badge';
import { Button } from '@/components/ui/shadcn/button';
import { useProcessLock } from '@/hooks/use-process-lock';
import { useSession } from '@/hooks/use-session';
import { useRencanaMutation } from '@/hooks/use-sipd-ri';

export const PerencanaanRkaPage: React.FC = () => {
	const { activeTahun, ensureRiSession, isAuthenticated, openAuthModal } = useSession();
	const { isLocked, runningTask } = useProcessLock();

	// Mutations for Jadwal & RKA Entities (tanpa destructuring verbose)
	const scrapeJadwal = useRencanaMutation('scrapeJadwal');
	const compareJadwal = useRencanaMutation('compareJadwal');
	const syncJadwal = useRencanaMutation('syncJadwal');

	const scrapeRkaSkpd = useRencanaMutation('scrapeRkaSkpd');
	const compareRkaSkpd = useRencanaMutation('compareRkaSkpd');
	const syncRkaSkpd = useRencanaMutation('syncRkaSkpd');

	const scrapeRkaPendapatan = useRencanaMutation('scrapeRkaPendapatan');
	const compareRkaPendapatan = useRencanaMutation('compareRkaPendapatan');
	const syncRkaPendapatan = useRencanaMutation('syncRkaPendapatan');

	const scrapeRkaGiat = useRencanaMutation('scrapeRkaGiat');
	const compareRkaGiat = useRencanaMutation('compareRkaGiat');
	const syncRkaGiat = useRencanaMutation('syncRkaGiat');

	const scrapeRkaGiatCapaian = useRencanaMutation('scrapeRkaGiatCapaian');
	const compareRkaGiatCapaian = useRencanaMutation('compareRkaGiatCapaian');
	const syncRkaGiatCapaian = useRencanaMutation('syncRkaGiatCapaian');

	const scrapeRkaGiatOutput = useRencanaMutation('scrapeRkaGiatOutput');
	const compareRkaGiatOutput = useRencanaMutation('compareRkaGiatOutput');
	const syncRkaGiatOutput = useRencanaMutation('syncRkaGiatOutput');

	const scrapeRkaGiatHasil = useRencanaMutation('scrapeRkaGiatHasil');
	const compareRkaGiatHasil = useRencanaMutation('compareRkaGiatHasil');
	const syncRkaGiatHasil = useRencanaMutation('syncRkaGiatHasil');

	const scrapeRkaSubGiatAktif = useRencanaMutation('scrapeRkaSubGiatAktif');
	const compareRkaSubGiatAktif = useRencanaMutation('compareRkaSubGiatAktif');
	const syncRkaSubGiatAktif = useRencanaMutation('syncRkaSubGiatAktif');

	const scrapeRkaSubGiatDana = useRencanaMutation('scrapeRkaSubGiatDana');
	const compareRkaSubGiatDana = useRencanaMutation('compareRkaSubGiatDana');
	const syncRkaSubGiatDana = useRencanaMutation('syncRkaSubGiatDana');

	const scrapeRkaSubGiatLokasi = useRencanaMutation('scrapeRkaSubGiatLokasi');
	const compareRkaSubGiatLokasi = useRencanaMutation('compareRkaSubGiatLokasi');
	const syncRkaSubGiatLokasi = useRencanaMutation('syncRkaSubGiatLokasi');

	const scrapeRkaSubGiatOutput = useRencanaMutation('scrapeRkaSubGiatOutput');
	const compareRkaSubGiatOutput = useRencanaMutation('compareRkaSubGiatOutput');
	const syncRkaSubGiatOutput = useRencanaMutation('syncRkaSubGiatOutput');

	const scrapeRkaSubGiatTag = useRencanaMutation('scrapeRkaSubGiatTag');
	const compareRkaSubGiatTag = useRencanaMutation('compareRkaSubGiatTag');
	const syncRkaSubGiatTag = useRencanaMutation('syncRkaSubGiatTag');

	const scrapeRkaSubGiatSubsRinci = useRencanaMutation('scrapeRkaSubGiatSubsRinci');
	const compareRkaSubGiatSubsRinci = useRencanaMutation('compareRkaSubGiatSubsRinci');
	const syncRkaSubGiatSubsRinci = useRencanaMutation('syncRkaSubGiatSubsRinci');

	const scrapeRkaSubGiatKetRinci = useRencanaMutation('scrapeRkaSubGiatKetRinci');
	const compareRkaSubGiatKetRinci = useRencanaMutation('compareRkaSubGiatKetRinci');
	const syncRkaSubGiatKetRinci = useRencanaMutation('syncRkaSubGiatKetRinci');

	const scrapeRkaRinci = useRencanaMutation('scrapeRkaRinci');
	const compareRkaRinci = useRencanaMutation('compareRkaRinci');
	const syncRkaRinci = useRencanaMutation('syncRkaRinci');

	const scrapeRkaPembiayaan = useRencanaMutation('scrapeRkaPembiayaan');
	const compareRkaPembiayaan = useRencanaMutation('compareRkaPembiayaan');
	const syncRkaPembiayaan = useRencanaMutation('syncRkaPembiayaan');

	const guardRi = async (): Promise<boolean> => {
		const ok = await ensureRiSession();
		return ok;
	};

	const filterParams = { tahun: activeTahun };

	const subGiatRinciCards = [
		{
			entity: 'rkaSubGiatSubsRinci' as const,
			title: 'Sub Giat - Kelompok Rinci (Subs)',
			description: 'Pengelompokan rincian belanja dan paket pekerjaan per sub kegiatan.',
			tag: 'Kelompok Rinci',
			scrape: scrapeRkaSubGiatSubsRinci,
			compare: compareRkaSubGiatSubsRinci,
			sync: syncRkaSubGiatSubsRinci
		},
		{
			entity: 'rkaSubGiatKetRinci' as const,
			title: 'Sub Giat - Keterangan Rinci',
			description: 'Keterangan dan catatan rincian belanja per sub kegiatan.',
			tag: 'Ket. Rinci',
			scrape: scrapeRkaSubGiatKetRinci,
			compare: compareRkaSubGiatKetRinci,
			sync: syncRkaSubGiatKetRinci
		}
	];

	return (
		<div className='relative mx-auto flex h-full w-full max-w-7xl flex-col gap-6 overflow-y-auto p-6'>
			{/* Page Header */}
			<div className='flex flex-col justify-between gap-4 border-b pb-4 md:flex-row md:items-center'>
				<div className='flex flex-col gap-1'>
					<div className='flex items-center gap-2.5'>
						<div className='bg-primary/10 text-primary rounded-lg p-2'>
							<FileSpreadsheetIcon className='size-5' />
						</div>
						<h1 className='text-2xl font-bold tracking-tight'>Dokumen RKA (SIPD-RI)</h1>
						<Badge variant='outline' className='px-2 py-0.5 text-xs font-semibold'>
							Tahun {activeTahun}
						</Badge>
					</div>
					<p className='text-muted-foreground text-xs'>
						Kelola sinkronisasi Master Jadwal dan 15 entitas dokumen rencana kerja anggaran (RKA) SIPD-RI.
					</p>
				</div>

				<div className='flex items-center gap-2'>
					{isAuthenticated ? (
						<Badge
							variant='default'
							className='gap-1.5 border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-1 text-emerald-700 dark:text-emerald-400'
						>
							<ShieldCheckIcon className='size-3.5' />
							<span>Sesi SIPD-RI Aktif</span>
						</Badge>
					) : (
						<Button
							variant='outline'
							size='sm'
							onClick={() => openAuthModal('ri')}
							className='gap-1.5 border-amber-500/40 text-xs text-amber-600 hover:bg-amber-500/10 dark:text-amber-400'
						>
							<RefreshCwIcon className='size-3.5' />
							<span>Login SIPD-RI</span>
						</Button>
					)}
				</div>
			</div>

			{/* Active Process Alert Banner */}
			{isLocked && (
				<div className='border-primary/30 bg-primary/10 text-primary fixed top-20 z-5 mr-auto flex w-fit animate-pulse items-center justify-center gap-2.5 rounded-xl border px-4 py-2.5 text-xs font-medium shadow-xs'>
					<Loader2Icon className='size-4 shrink-0 animate-spin' />
					<span>
						<strong>Sedang Berjalan:</strong> {runningTask || 'Proses sedang berlangsung...'} Seluruh
						tombol lainnya dinonaktifkan sementara untuk menjaga integritas data.
					</span>
				</div>
			)}

			{/* Cards Grid: 13 RKA Entities */}
			<div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3'>
				{/* 1. Master Jadwal Anggaran */}
				<SyncEntityCard
					title='Master Jadwal Anggaran'
					description='Jadwal pembukaan input dan masa berlaku tahapan anggaran daerah.'
					entity='jadwal'
					filterParams={{ tahun: activeTahun }}
					tag='Siklus'
					isScraping={scrapeJadwal.isPending}
					isComparing={compareJadwal.isPending}
					isSyncing={syncJadwal.isPending}
					onScrap={async (filters) => {
						if (!(await guardRi())) return;
						await scrapeJadwal.mutateAsync({ tahun: filters.tahun });
					}}
					onCompare={async () => {
						await compareJadwal.mutateAsync({ tahun: activeTahun });
					}}
					onSync={async (filters) => {
						await syncJadwal.mutateAsync({
							tahun: filters.tahun,
							status: filters.syncStatus === 'all' ? 'all' : ['new', 'updated']
						});
					}}
				/>

				{/* 2. RKA Belanja SKPD */}
				<SyncEntityCard
					title='RKA Belanja SKPD'
					description='Ringkasan pagu dan belanja per SKPD pada jadwal anggaran aktif.'
					entity='rkaSkpd'
					filterParams={filterParams}
					tag='Pagu SKPD'
					jadwal={{ isRequired: false }}
					skpd={{ isRequired: false }}
					isScraping={scrapeRkaSkpd.isPending}
					isComparing={compareRkaSkpd.isPending}
					isSyncing={syncRkaSkpd.isPending}
					onScrap={async (filters) => {
						if (!(await guardRi())) return;
						await scrapeRkaSkpd.mutateAsync({
							tahun: filters.tahun,
							idUnit: filters.idSkpd,
							idJadwal: filters.idJadwal
						});
					}}
					onCompare={async () => {
						await compareRkaSkpd.mutateAsync({ tahun: activeTahun });
					}}
					onSync={async (filters) => {
						await syncRkaSkpd.mutateAsync({
							tahun: filters.tahun,
							idJadwal: filters.idJadwal,
							status: filters.syncStatus === 'all' ? 'all' : ['new', 'updated'],
							idSkpd: filters.idSkpd
						});
					}}
				/>

				{/* 3. RKA Pendapatan */}
				<SyncEntityCard
					title='RKA Pendapatan'
					description='Target dan rincian penerimaan pendapatan daerah per SKPD.'
					entity='rkaPendapatan'
					filterParams={filterParams}
					jadwal={{ isRequired: false }}
					skpd={{ isRequired: false }}
					tag='Pendapatan'
					isScraping={scrapeRkaPendapatan.isPending}
					isComparing={compareRkaPendapatan.isPending}
					isSyncing={syncRkaPendapatan.isPending}
					onScrap={async (filters) => {
						if (!(await guardRi())) return;
						await scrapeRkaPendapatan.mutateAsync({
							tahun: filters.tahun,
							idJadwal: filters.idJadwal,
							idUnit: filters.idSkpd
						});
					}}
					onCompare={async () => {
						await compareRkaPendapatan.mutateAsync({ tahun: activeTahun });
					}}
					onSync={async (filters) => {
						await syncRkaPendapatan.mutateAsync({
							tahun: filters.tahun,
							idJadwal: filters.idJadwal,
							idSkpd: filters.idSkpd,
							status: filters.syncStatus === 'all' ? 'all' : ['new', 'updated']
						});
					}}
				/>

				{/* 4. RKA Kegiatan */}
				<SyncEntityCard
					title='RKA Kegiatan (Giat)'
					description='Daftar kegiatan anggaran di bawah program dan bidang urusan.'
					entity='rkaGiat'
					filterParams={filterParams}
					jadwal={{ isRequired: false }}
					skpd={{ isRequired: false }}
					tag='Kegiatan'
					isScraping={scrapeRkaGiat.isPending}
					isComparing={compareRkaGiat.isPending}
					isSyncing={syncRkaGiat.isPending}
					onScrap={async (filters) => {
						if (!(await guardRi())) return;
						await scrapeRkaGiat.mutateAsync({
							tahun: filters.tahun,
							idJadwal: filters.idJadwal,
							idSkpd: filters.idSkpd
						});
					}}
					onCompare={async () => {
						await compareRkaGiat.mutateAsync({ tahun: activeTahun });
					}}
					onSync={async (filters) => {
						await syncRkaGiat.mutateAsync({
							tahun: filters.tahun,
							idJadwal: filters.idJadwal,
							idSkpd: filters.idSkpd,
							status: filters.syncStatus === 'all' ? 'all' : ['new', 'updated']
						});
					}}
				/>

				{/* 5. Capaian Kegiatan */}
				<SyncEntityCard
					title='Capaian Kegiatan'
					description='Tolak ukur dan target capaian indikator kegiatan anggaran.'
					entity='rkaGiatCapaian'
					filterParams={filterParams}
					jadwal={{ isRequired: true }}
					skpd={{ isRequired: false }}
					tag='Indikator'
					isScraping={scrapeRkaGiatCapaian.isPending}
					isComparing={compareRkaGiatCapaian.isPending}
					isSyncing={syncRkaGiatCapaian.isPending}
					onScrap={async (filters) => {
						if (!(await guardRi())) return;
						await scrapeRkaGiatCapaian.mutateAsync({
							tahun: filters.tahun,
							idJadwal: filters.idJadwal,
							idSkpd: filters.idSkpd
						});
					}}
					onCompare={async () => {
						await compareRkaGiatCapaian.mutateAsync({ tahun: activeTahun });
					}}
					onSync={async (filters) => {
						await syncRkaGiatCapaian.mutateAsync({
							tahun: filters.tahun,
							idJadwal: filters.idJadwal,
							idSkpd: filters.idSkpd,
							status: filters.syncStatus === 'all' ? 'all' : ['new', 'updated']
						});
					}}
				/>

				{/* 6. Output Kegiatan */}
				<SyncEntityCard
					title='Output Kegiatan'
					description='Target keluaran fisik atau hasil kuantitatif kegiatan anggaran.'
					entity='rkaGiatOutput'
					filterParams={filterParams}
					jadwal={{ isRequired: true }}
					skpd={{ isRequired: false }}
					tag='Keluaran'
					isScraping={scrapeRkaGiatOutput.isPending}
					isComparing={compareRkaGiatOutput.isPending}
					isSyncing={syncRkaGiatOutput.isPending}
					onScrap={async (filters) => {
						if (!(await guardRi())) return;
						await scrapeRkaGiatOutput.mutateAsync({
							tahun: filters.tahun,
							idJadwal: filters.idJadwal,
							idSkpd: filters.idSkpd
						});
					}}
					onCompare={async () => {
						await compareRkaGiatOutput.mutateAsync({ tahun: activeTahun });
					}}
					onSync={async (filters) => {
						await syncRkaGiatOutput.mutateAsync({
							tahun: filters.tahun,
							idJadwal: filters.idJadwal,
							idSkpd: filters.idSkpd,
							status: filters.syncStatus === 'all' ? 'all' : ['new', 'updated']
						});
					}}
				/>

				{/* 7. Hasil Kegiatan (Outcome) */}
				<SyncEntityCard
					title='Hasil Kegiatan (Outcome)'
					description='Tolak ukur kinerja dan target hasil/dampak capaian pelaksanaan kegiatan.'
					entity='rkaGiatHasil'
					filterParams={filterParams}
					jadwal={{ isRequired: true }}
					skpd={{ isRequired: false }}
					tag='Hasil/Outcome'
					isScraping={scrapeRkaGiatHasil.isPending}
					isComparing={compareRkaGiatHasil.isPending}
					isSyncing={syncRkaGiatHasil.isPending}
					onScrap={async (filters) => {
						if (!(await guardRi())) return;
						await scrapeRkaGiatHasil.mutateAsync({
							tahun: filters.tahun,
							idJadwal: filters.idJadwal,
							idSkpd: filters.idSkpd
						});
					}}
					onCompare={async () => {
						await compareRkaGiatHasil.mutateAsync({ tahun: activeTahun });
					}}
					onSync={async (filters) => {
						await syncRkaGiatHasil.mutateAsync({
							tahun: filters.tahun,
							idJadwal: filters.idJadwal,
							idSkpd: filters.idSkpd,
							status: filters.syncStatus === 'all' ? 'all' : ['new', 'updated']
						});
					}}
				/>

				{/* 7. Sub Kegiatan (Aktif) */}
				<SyncEntityCard
					title='Sub Kegiatan (Aktif)'
					description='Sub kegiatan yang dialokasikan pagu belanja pada jadwal anggaran aktif.'
					entity='rkaSubGiatAktif'
					filterParams={filterParams}
					jadwal={{ isRequired: true }}
					skpd={{ isRequired: false }}
					tag='Sub Giat'
					isScraping={scrapeRkaSubGiatAktif.isPending}
					isComparing={compareRkaSubGiatAktif.isPending}
					isSyncing={syncRkaSubGiatAktif.isPending}
					onScrap={async (filters) => {
						if (!(await guardRi())) return;
						await scrapeRkaSubGiatAktif.mutateAsync({
							tahun: filters.tahun,
							idJadwal: filters.idJadwal,
							idSkpd: filters.idSkpd
						});
					}}
					onCompare={async () => {
						await compareRkaSubGiatAktif.mutateAsync({ tahun: activeTahun });
					}}
					onSync={async (filters) => {
						await syncRkaSubGiatAktif.mutateAsync({
							tahun: filters.tahun,
							idJadwal: filters.idJadwal,
							idSkpd: filters.idSkpd,
							status: filters.syncStatus === 'all' ? 'all' : ['new', 'updated']
						});
					}}
				/>

				{/* 8. Sub Giat Dana */}
				<SyncEntityCard
					title='Sub Giat - Sumber Dana'
					description='Alokasi dan pemetaan sumber dana per sub kegiatan anggaran.'
					entity='rkaSubGiatDana'
					filterParams={filterParams}
					jadwal={{ isRequired: true }}
					skpd={{ isRequired: false }}
					subGiat={{ isRequired: false }}
					tag='Dana'
					isScraping={scrapeRkaSubGiatDana.isPending}
					isComparing={compareRkaSubGiatDana.isPending}
					isSyncing={syncRkaSubGiatDana.isPending}
					onScrap={async (filters) => {
						if (!(await guardRi())) return;
						await scrapeRkaSubGiatDana.mutateAsync({
							tahun: filters.tahun,
							idJadwal: filters.idJadwal,
							idSkpd: filters.idSkpd,
							idSubGiat: filters.idSubGiat
						});
					}}
					onCompare={async () => {
						await compareRkaSubGiatDana.mutateAsync({ tahun: activeTahun });
					}}
					onSync={async (filters) => {
						await syncRkaSubGiatDana.mutateAsync({
							tahun: filters.tahun,
							idJadwal: filters.idJadwal,
							idSkpd: filters.idSkpd,
							idSubGiat: filters.idSubGiat,
							status: filters.syncStatus === 'all' ? 'all' : ['new', 'updated']
						});
					}}
				/>

				{/* 9. Sub Giat Lokasi */}
				<SyncEntityCard
					title='Sub Giat - Lokasi'
					description='Titik lokasi wilayah pelaksanaan sub kegiatan (Kecamatan/Kelurahan).'
					entity='rkaSubGiatLokasi'
					filterParams={filterParams}
					jadwal={{ isRequired: true }}
					skpd={{ isRequired: false }}
					subGiat={{ isRequired: false }}
					tag='Spasial'
					isScraping={scrapeRkaSubGiatLokasi.isPending}
					isComparing={compareRkaSubGiatLokasi.isPending}
					isSyncing={syncRkaSubGiatLokasi.isPending}
					onScrap={async (filters) => {
						if (!(await guardRi())) return;
						await scrapeRkaSubGiatLokasi.mutateAsync({
							tahun: filters.tahun,
							idJadwal: filters.idJadwal,
							idSkpd: filters.idSkpd,
							idSubGiat: filters.idSubGiat
						});
					}}
					onCompare={async () => {
						await compareRkaSubGiatLokasi.mutateAsync({ tahun: activeTahun });
					}}
					onSync={async (filters) => {
						await syncRkaSubGiatLokasi.mutateAsync({
							tahun: filters.tahun,
							idJadwal: filters.idJadwal,
							idSkpd: filters.idSkpd,
							idSubGiat: filters.idSubGiat,
							status: filters.syncStatus === 'all' ? 'all' : ['new', 'updated']
						});
					}}
				/>

				{/* 10. Sub Giat Output */}
				<SyncEntityCard
					title='Sub Giat - Output'
					description='Indikator keluaran, tolak ukur kinerja, dan target sub kegiatan.'
					entity='rkaSubGiatOutput'
					filterParams={filterParams}
					jadwal={{ isRequired: true }}
					skpd={{ isRequired: false }}
					subGiat={{ isRequired: false }}
					tag='Keluaran'
					isScraping={scrapeRkaSubGiatOutput.isPending}
					isComparing={compareRkaSubGiatOutput.isPending}
					isSyncing={syncRkaSubGiatOutput.isPending}
					onScrap={async (filters) => {
						if (!(await guardRi())) return;
						await scrapeRkaSubGiatOutput.mutateAsync({
							tahun: filters.tahun,
							idJadwal: filters.idJadwal,
							idSkpd: filters.idSkpd,
							idSubGiat: filters.idSubGiat
						});
					}}
					onCompare={async () => {
						await compareRkaSubGiatOutput.mutateAsync({ tahun: activeTahun });
					}}
					onSync={async (filters) => {
						await syncRkaSubGiatOutput.mutateAsync({
							tahun: filters.tahun,
							idJadwal: filters.idJadwal,
							idSkpd: filters.idSkpd,
							idSubGiat: filters.idSubGiat,
							status: filters.syncStatus === 'all' ? 'all' : ['new', 'updated']
						});
					}}
				/>

				{/* 11. Sub Giat Label & Tag */}
				<SyncEntityCard
					title='Sub Giat - Label & Tag'
					description='Pengelompokan tematik dan label prioritas sub kegiatan.'
					entity='rkaSubGiatTag'
					filterParams={filterParams}
					jadwal={{ isRequired: true }}
					skpd={{ isRequired: false }}
					subGiat={{ isRequired: false }}
					tag='Klasifikasi'
					isScraping={scrapeRkaSubGiatTag.isPending}
					isComparing={compareRkaSubGiatTag.isPending}
					isSyncing={syncRkaSubGiatTag.isPending}
					onScrap={async (filters) => {
						if (!(await guardRi())) return;
						await scrapeRkaSubGiatTag.mutateAsync({
							tahun: filters.tahun,
							idJadwal: filters.idJadwal,
							idSkpd: filters.idSkpd,
							idSubGiat: filters.idSubGiat
						});
					}}
					onCompare={async () => {
						await compareRkaSubGiatTag.mutateAsync({ tahun: activeTahun });
					}}
					onSync={async (filters) => {
						await syncRkaSubGiatTag.mutateAsync({
							tahun: filters.tahun,
							idJadwal: filters.idJadwal,
							idSkpd: filters.idSkpd,
							idSubGiat: filters.idSubGiat,
							status: filters.syncStatus === 'all' ? 'all' : ['new', 'updated']
						});
					}}
				/>

				{/* Sub Giat Kelompok Rinci (Subs) & Keterangan Rinci */}
				{subGiatRinciCards.map(({ entity, title, description, tag, scrape, compare, sync }) => (
					<SyncEntityCard
						key={entity}
						title={title}
						description={description}
						entity={entity}
						filterParams={filterParams}
						jadwal={{ isRequired: true }}
						skpd={{ isRequired: false }}
						subGiat={{ isRequired: false }}
						tag={tag}
						isScraping={scrape.isPending}
						isComparing={compare.isPending}
						isSyncing={sync.isPending}
						onScrap={async (filters) => {
							if (!(await guardRi())) return;
							await scrape.mutateAsync({
								tahun: filters.tahun,
								idJadwal: filters.idJadwal,
								idSkpd: filters.idSkpd,
								idSubGiat: filters.idSubGiat
							});
						}}
						onCompare={async () => {
							await compare.mutateAsync({ tahun: activeTahun });
						}}
						onSync={async (filters) => {
							await sync.mutateAsync({
								tahun: filters.tahun,
								idJadwal: filters.idJadwal,
								idSkpd: filters.idSkpd,
								idSubGiat: filters.idSubGiat,
								status: filters.syncStatus === 'all' ? 'all' : ['new', 'updated']
							});
						}}
					/>
				))}

				{/* 12. RKA Rincian Belanja */}
				<SyncEntityCard
					title='RKA Rincian Belanja'
					description='Komponen rincian belanja (koefisien, volume, harga satuan, pajak).'
					entity='rkaRinci'
					filterParams={filterParams}
					jadwal={{ isRequired: true }}
					skpd={{ isRequired: false }}
					subGiat={{ isRequired: false }}
					tag='Rincian'
					isScraping={scrapeRkaRinci.isPending}
					isComparing={compareRkaRinci.isPending}
					isSyncing={syncRkaRinci.isPending}
					onScrap={async (filters) => {
						if (!(await guardRi())) return;
						await scrapeRkaRinci.mutateAsync({
							tahun: filters.tahun,
							idJadwal: filters.idJadwal,
							idSkpd: filters.idSkpd,
							idSubGiat: filters.idSubGiat
						});
					}}
					onCompare={async () => {
						await compareRkaRinci.mutateAsync({ tahun: activeTahun });
					}}
					onSync={async (filters) => {
						await syncRkaRinci.mutateAsync({
							tahun: filters.tahun,
							idJadwal: filters.idJadwal,
							idSkpd: filters.idSkpd,
							idSubGiat: filters.idSubGiat,
							status: filters.syncStatus === 'all' ? 'all' : ['new', 'updated']
						});
					}}
				/>

				{/* 13. RKA Pembiayaan */}
				<SyncEntityCard
					title='RKA Pembiayaan'
					description='Penerimaan pembiayaan (SiLPA) dan pengeluaran pembiayaan daerah.'
					entity='rkaPembiayaan'
					filterParams={filterParams}
					jadwal={{ isRequired: true }}
					skpd={{ isRequired: false }}
					tag='Pembiayaan'
					isScraping={scrapeRkaPembiayaan.isPending}
					isComparing={compareRkaPembiayaan.isPending}
					isSyncing={syncRkaPembiayaan.isPending}
					onScrap={async (filters) => {
						if (!(await guardRi())) return;
						await scrapeRkaPembiayaan.mutateAsync({ tahun: filters.tahun, idUnit: filters.idSkpd });
					}}
					onCompare={async () => {
						await compareRkaPembiayaan.mutateAsync({ tahun: activeTahun });
					}}
					onSync={async (filters) => {
						await syncRkaPembiayaan.mutateAsync({
							tahun: filters.tahun,
							idJadwal: filters.idJadwal,
							status: filters.syncStatus === 'all' ? 'all' : ['new', 'updated']
						});
					}}
				/>
			</div>
		</div>
	);
};
