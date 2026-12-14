import { DatabaseIcon, Loader2Icon, RefreshCwIcon, ShieldCheckIcon } from 'lucide-react';
import type React from 'react';
import { useState } from 'react';

import { SyncEntityCard } from '@/components/modules/sipd-ri/sync-entity-card';
import { Badge } from '@/components/ui/shadcn/badge';
import { Button } from '@/components/ui/shadcn/button';
import { useProcessLock } from '@/hooks/use-process-lock';
import { useSession } from '@/hooks/use-session';
import { useRencanaMutation } from '@/hooks/use-sipd-ri';
import { cn } from '@/lib/utils';

export const PerencanaanMasterPage: React.FC = () => {
	const { activeTahun, ensureRiSession, isAuthenticated, openAuthModal } = useSession();
	const { isLocked, runningTask } = useProcessLock();
	const [tipeStandarHarga, setTipeStandarHarga] = useState<'ALL' | 'SSH' | 'HSPK' | 'ASB' | 'SBU'>(
		'ALL'
	);

	// Mutations for all 9 Master Entities (tanpa destructuring verbose)
	const scrapeAkun = useRencanaMutation('scrapeAkun');
	const compareAkun = useRencanaMutation('compareAkun');
	const syncAkun = useRencanaMutation('syncAkun');

	const scrapeSumberDana = useRencanaMutation('scrapeSumberDana');
	const compareSumberDana = useRencanaMutation('compareSumberDana');
	const syncSumberDana = useRencanaMutation('syncSumberDana');

	const scrapeSatuan = useRencanaMutation('scrapeSatuan');
	const compareSatuan = useRencanaMutation('compareSatuan');
	const syncSatuan = useRencanaMutation('syncSatuan');

	const scrapeStandarHarga = useRencanaMutation('scrapeStandarHarga');
	const compareStandarHarga = useRencanaMutation('compareStandarHarga');
	const syncStandarHarga = useRencanaMutation('syncStandarHarga');

	const scrapeTahapan = useRencanaMutation('scrapeTahapan');
	const compareTahapan = useRencanaMutation('compareTahapan');
	const syncTahapan = useRencanaMutation('syncTahapan');

	const scrapeUrusan = useRencanaMutation('scrapeUrusan');
	const compareUrusan = useRencanaMutation('compareUrusan');

	const scrapeBidangUrusan = useRencanaMutation('scrapeBidangUrusan');
	const compareBidangUrusan = useRencanaMutation('compareBidangUrusan');
	const syncBidangUrusan = useRencanaMutation('syncBidangUrusan');

	const scrapeDaerah = useRencanaMutation('scrapeDaerah');
	const compareDaerah = useRencanaMutation('compareDaerah');
	const syncDaerah = useRencanaMutation('syncDaerah');

	const scrapeSkpd = useRencanaMutation('scrapeSkpd');
	const compareSkpd = useRencanaMutation('compareSkpd');
	const syncSkpd = useRencanaMutation('syncSkpd');

	const guardRi = async (): Promise<boolean> => {
		const ok = await ensureRiSession();
		return ok;
	};

	return (
		<div className='relative mx-auto flex h-fit w-full max-w-7xl flex-col gap-6'>
			{/* Page Header */}
			<div className='flex flex-col justify-between gap-4 border-b pb-4 md:flex-row md:items-center'>
				<div className='flex flex-col gap-1'>
					<div className='flex items-center gap-2.5'>
						<div className='bg-primary/10 text-primary rounded-lg p-2'>
							<DatabaseIcon className='size-5' />
						</div>
						<h1 className='text-2xl font-bold tracking-tight'>Data Master (SIPD-RI)</h1>
						<Badge variant='outline' className='px-2 py-0.5 text-xs font-semibold'>
							Tahun {activeTahun}
						</Badge>
					</div>
					<p className='text-muted-foreground text-xs'>
						Kelola sinkronisasi 9 entitas referensi dan data master SIPD-RI. Klik Scrap untuk ambil data,
						Compare untuk meninjau status, dan Sync untuk mengirim data ke Backend.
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

			{/* Cards Grid: 10 Data Master Entities */}
			<div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3'>
				{/* 1. Master Akun */}
				<SyncEntityCard
					title='Master Akun Keuangan'
					description='Daftar rekening dan kodefikasi akun pendapatan, belanja, dan pembiayaan.'
					entity='akun'
					filterParams={{ tahun: activeTahun }}
					tag='Master'
					isScraping={scrapeAkun.isPending}
					isComparing={compareAkun.isPending}
					isSyncing={syncAkun.isPending}
					onScrap={async (filters) => {
						if (!(await guardRi())) return;
						await scrapeAkun.mutateAsync({ tahun: filters.tahun });
					}}
					onCompare={async () => {
						await compareAkun.mutateAsync({ tahun: activeTahun });
					}}
					onSync={async (filters) => {
						await syncAkun.mutateAsync({
							tahun: filters.tahun,
							status: filters.syncStatus === 'all' ? 'all' : ['new', 'updated']
						});
					}}
				/>

				{/* 2. Master Sumber Dana */}
				<SyncEntityCard
					title='Master Sumber Dana'
					description='Daftar sumber penerimaan dan pendanaan anggaran daerah (DAU, DAK, PAD, dll).'
					entity='sumberDana'
					filterParams={{ tahun: activeTahun }}
					tag='Master'
					isScraping={scrapeSumberDana.isPending}
					isComparing={compareSumberDana.isPending}
					isSyncing={syncSumberDana.isPending}
					onScrap={async (filters) => {
						if (!(await guardRi())) return;
						await scrapeSumberDana.mutateAsync({ tahun: filters.tahun });
					}}
					onCompare={async () => {
						await compareSumberDana.mutateAsync({ tahun: activeTahun });
					}}
					onSync={async (filters) => {
						await syncSumberDana.mutateAsync({
							tahun: filters.tahun,
							status: filters.syncStatus === 'all' ? 'all' : ['new', 'updated']
						});
					}}
				/>

				{/* 3. Master Satuan */}
				<SyncEntityCard
					title='Master Satuan'
					description='Standar nomenklatur satuan kuantitas (Orang/Bulan, Paket, Unit, dll).'
					entity='satuan'
					filterParams={{ tahun: activeTahun }}
					tag='Master'
					isScraping={scrapeSatuan.isPending}
					isComparing={compareSatuan.isPending}
					isSyncing={syncSatuan.isPending}
					onScrap={async (filters) => {
						if (!(await guardRi())) return;
						await scrapeSatuan.mutateAsync({ tahun: filters.tahun });
					}}
					onCompare={async () => {
						await compareSatuan.mutateAsync({ tahun: activeTahun });
					}}
					onSync={async (filters) => {
						await syncSatuan.mutateAsync({
							tahun: filters.tahun,
							status: filters.syncStatus === 'all' ? 'all' : ['new', 'updated']
						});
					}}
				/>

				{/* 4. Standar Harga (SSH/ASB/SBU/HSPK) */}
				<SyncEntityCard
					title='Standar Harga (SSH/ASB/SBU/HSPK)'
					description='Standar Satuan Harga, Standar Biaya Umum, Harga Satuan Pokok Kegiatan, dan ASB.'
					entity='standarHarga'
					filterParams={{
						tahun: activeTahun,
						tipeStandarHarga: tipeStandarHarga !== 'ALL' ? tipeStandarHarga : undefined
					}}
					tipeStandarHarga={{ isRequired: true, initialTipe: tipeStandarHarga }}
					tag='Komponen'
					isScraping={scrapeStandarHarga.isPending}
					isComparing={compareStandarHarga.isPending}
					isSyncing={syncStandarHarga.isPending}
					onScrap={async (filters) => {
						if (!(await guardRi())) return;
						await scrapeStandarHarga.mutateAsync({
							tahun: filters.tahun,
							tipe: filters.tipeStandarHarga || 'ALL'
						});
					}}
					onCompare={async () => {
						await compareStandarHarga.mutateAsync({
							tahun: activeTahun,
							tipe: tipeStandarHarga !== 'ALL' ? tipeStandarHarga : undefined
						});
					}}
					onSync={async (filters) => {
						await syncStandarHarga.mutateAsync({
							tahun: filters.tahun,
							tipe: filters.tipeStandarHarga !== 'ALL' ? filters.tipeStandarHarga : undefined,
							status: filters.syncStatus === 'all' ? 'all' : ['new', 'updated']
						});
					}}
				>
					<div className='bg-muted/60 my-1.5 flex items-center gap-1 overflow-x-auto rounded-lg border p-1 text-[11px]'>
						{(['ALL', 'SSH', 'HSPK', 'ASB', 'SBU'] as const).map((t) => (
							<button
								key={t}
								type='button'
								onClick={() => setTipeStandarHarga(t)}
								className={cn(
									'shrink-0 rounded-md px-2 py-0.5 font-medium transition-all',
									tipeStandarHarga === t
										? 'bg-background text-foreground font-semibold shadow-xs'
										: 'text-muted-foreground hover:text-foreground'
								)}
							>
								{t === 'ALL' ? 'Semua' : t}
							</button>
						))}
					</div>
				</SyncEntityCard>

				{/* 5. Master Tahapan */}
				<SyncEntityCard
					title='Tahapan Anggaran'
					description='Jadwal tahapan perencanaan (Rancangan Awal, Penetapan, Perubahan).'
					entity='tahapan'
					filterParams={{ tahun: activeTahun }}
					tag='Siklus'
					isScraping={scrapeTahapan.isPending}
					isComparing={compareTahapan.isPending}
					isSyncing={syncTahapan.isPending}
					onScrap={async (filters) => {
						if (!(await guardRi())) return;
						await scrapeTahapan.mutateAsync({ tahun: filters.tahun });
					}}
					onCompare={async () => {
						await compareTahapan.mutateAsync({ tahun: activeTahun });
					}}
					onSync={async (filters) => {
						await syncTahapan.mutateAsync({
							tahun: filters.tahun,
							status: filters.syncStatus === 'all' ? 'all' : ['new', 'updated']
						});
					}}
				/>

				{/* 6. Master Urusan */}
				<SyncEntityCard
					title='Master Urusan'
					description='Klasifikasi urusan pemerintahan wajib dan pilihan daerah.'
					entity='urusan'
					filterParams={{ tahun: activeTahun }}
					tag='Nomenklatur'
					isScraping={scrapeUrusan.isPending}
					isComparing={compareUrusan.isPending}
					isSyncing={syncBidangUrusan.isPending}
					onScrap={async (filters) => {
						if (!(await guardRi())) return;
						await scrapeUrusan.mutateAsync({ tahun: filters.tahun });
					}}
					onCompare={async () => {
						await compareUrusan.mutateAsync({ tahun: activeTahun });
					}}
					onSync={async (filters) => {
						await syncBidangUrusan.mutateAsync({
							tahun: filters.tahun,
							status: filters.syncStatus === 'all' ? 'all' : ['new', 'updated']
						});
					}}
				/>

				{/* 7. Master Bidang Urusan */}
				<SyncEntityCard
					title='Bidang Urusan'
					description='Pemetaan bidang urusan pemerintahan daerah terhadap urusan utama.'
					entity='bidangUrusan'
					filterParams={{ tahun: activeTahun }}
					tag='Nomenklatur'
					isScraping={scrapeBidangUrusan.isPending}
					isComparing={compareBidangUrusan.isPending}
					isSyncing={syncBidangUrusan.isPending}
					onScrap={async (filters) => {
						if (!(await guardRi())) return;
						await scrapeBidangUrusan.mutateAsync({ tahun: filters.tahun });
					}}
					onCompare={async () => {
						await compareBidangUrusan.mutateAsync({ tahun: activeTahun });
					}}
					onSync={async (filters) => {
						await syncBidangUrusan.mutateAsync({
							tahun: filters.tahun,
							status: filters.syncStatus === 'all' ? 'all' : ['new', 'updated']
						});
					}}
				/>

				{/* 8. Master Daerah / Wilayah */}
				<SyncEntityCard
					title='Wilayah / Daerah'
					description='Data identitas pemerintah daerah, provinsi, dan kabupaten/kota.'
					entity='daerah'
					filterParams={{ tahun: activeTahun }}
					tag='Wilayah'
					isScraping={scrapeDaerah.isPending}
					isComparing={compareDaerah.isPending}
					isSyncing={syncDaerah.isPending}
					onScrap={async (filters) => {
						if (!(await guardRi())) return;
						await scrapeDaerah.mutateAsync({ tahun: filters.tahun });
					}}
					onCompare={async () => {
						await compareDaerah.mutateAsync({ tahun: activeTahun });
					}}
					onSync={async (filters) => {
						await syncDaerah.mutateAsync({
							tahun: filters.tahun,
							status: filters.syncStatus === 'all' ? 'all' : ['new', 'updated']
						});
					}}
				/>

				{/* 9. Master SKPD */}
				<SyncEntityCard
					title='Master SKPD / Unit Kerja'
					description='Daftar Organisasi Perangkat Daerah (Dinas, Badan, Kantor, Kecamatan).'
					entity='skpd'
					filterParams={{ tahun: activeTahun }}
					tag='Organisasi'
					isScraping={scrapeSkpd.isPending}
					isComparing={compareSkpd.isPending}
					isSyncing={syncSkpd.isPending}
					onScrap={async (filters) => {
						if (!(await guardRi())) return;
						await scrapeSkpd.mutateAsync({ tahun: filters.tahun });
					}}
					onCompare={async () => {
						await compareSkpd.mutateAsync({ tahun: activeTahun });
					}}
					onSync={async (filters) => {
						await syncSkpd.mutateAsync({
							tahun: filters.tahun,
							status: filters.syncStatus === 'all' ? 'all' : ['new', 'updated']
						});
					}}
				/>
			</div>
		</div>
	);
};
