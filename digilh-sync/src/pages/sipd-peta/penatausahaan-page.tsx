import { Loader2Icon, RefreshCwIcon, ShieldCheckIcon, WalletCardsIcon } from 'lucide-react';
import type React from 'react';

import { SyncPetaEntityCard } from '@/components/modules/sipd-peta';
import { Badge } from '@/components/ui/shadcn/badge';
import { Button } from '@/components/ui/shadcn/button';
import { useProcessLock } from '@/hooks/use-process-lock';
import { useSession } from '@/hooks/use-session';
import { usePetaMutation } from '@/hooks/use-sipd-peta';

export const PenatausahaanPage: React.FC = () => {
	const { activeTahun, ensurePetaSession, isPetaAuthenticated, petaSession, openAuthModal } =
		useSession();
	const { isLocked, runningTask } = useProcessLock();

	// Mutations for all 5 Keuangan (PETA) Entities
	const scrapeJadwal = usePetaMutation('scrapeJadwalPeta');
	const compareJadwal = usePetaMutation('compareJadwalPeta');
	const syncJadwal = usePetaMutation('syncJadwalPeta');

	const scrapeSkpd = usePetaMutation('scrapeSkpdPeta');
	const compareSkpd = usePetaMutation('compareSkpdPeta');
	const syncSkpd = usePetaMutation('syncSkpdPeta');

	const scrapeBlSubGiat = usePetaMutation('scrapeBlSubGiat');
	const compareBlSubGiat = usePetaMutation('compareBlSubGiat');

	const scrapeRak = usePetaMutation('scrapeRakPeta');
	const compareRak = usePetaMutation('compareRak');
	const syncRak = usePetaMutation('syncRak');

	const scrapeSpj = usePetaMutation('scrapeSpjPeta');
	const compareSpj = usePetaMutation('compareSpj');
	const syncSpj = usePetaMutation('syncSpj');

	const guardPeta = async (): Promise<boolean> => {
		const ok = await ensurePetaSession();
		return ok;
	};

	const filterParams = { tahun: activeTahun };

	return (
		<div className='mx-auto flex h-full w-full max-w-7xl flex-col gap-6 overflow-y-auto p-6'>
			{/* Page Header */}
			<div className='flex flex-col justify-between gap-4 border-b pb-4 md:flex-row md:items-center'>
				<div className='flex flex-col gap-1'>
					<div className='flex items-center gap-2.5'>
						<div className='bg-primary/10 text-primary rounded-lg p-2'>
							<WalletCardsIcon className='size-5' />
						</div>
						<h1 className='text-2xl font-bold tracking-tight'>Data Penatausahaan Keuangan (SIPD Peta)</h1>
						<Badge variant='outline' className='px-2 py-0.5 text-xs font-semibold'>
							Tahun {activeTahun}
						</Badge>
					</div>
					<p className='text-muted-foreground text-xs'>
						Kelola sinkronisasi Master Jadwal, SKPD, Belanja Sub Kegiatan, RAK, dan SPJ Fungsional SIPD
						Peta.
					</p>
				</div>

				<div className='flex items-center gap-2'>
					{isPetaAuthenticated ? (
						<Badge
							variant='default'
							className='gap-1.5 border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-1 text-emerald-700 dark:text-emerald-400'
						>
							<ShieldCheckIcon className='size-3.5' />
							<span>Sesi SIPD-Peta Aktif {petaSession?.namaUser ? `(${petaSession.namaUser})` : ''}</span>
						</Badge>
					) : (
						<Button
							variant='outline'
							size='sm'
							onClick={() => openAuthModal('peta')}
							className='cursor-pointer gap-1.5 border-amber-500/40 text-xs text-amber-600 hover:bg-amber-500/10 dark:text-amber-400'
						>
							<RefreshCwIcon className='size-3.5' />
							<span>Login SIPD-Peta</span>
						</Button>
					)}
				</div>
			</div>

			{/* Active Process Alert Banner */}
			{isLocked && (
				<div className='border-primary/30 bg-primary/10 text-primary flex animate-pulse items-center gap-2.5 rounded-xl border px-4 py-2.5 text-xs font-medium shadow-xs'>
					<Loader2Icon className='size-4 shrink-0 animate-spin' />
					<span>
						<strong>Sedang Berjalan:</strong> {runningTask || 'Proses sedang berlangsung...'} Seluruh
						tombol lainnya dinonaktifkan sementara untuk menjaga integritas data.
					</span>
				</div>
			)}

			{/* Cards Grid: 5 Data Penatausahaan Entities */}
			<div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3'>
				{/* 1. Master Jadwal Peta */}
				<SyncPetaEntityCard
					title='Master Jadwal Peta'
					description='Jadwal pergeseran DPA dan tahapan penatausahaan keuangan SIPD Peta.'
					entity='jadwal'
					filterParams={{ tahun: activeTahun }}
					tag='Jadwal DPA'
					isScraping={scrapeJadwal.isPending}
					isComparing={compareJadwal.isPending}
					isSyncing={syncJadwal.isPending}
					onScrap={async (filters) => {
						if (!(await guardPeta())) return;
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

				{/* 2. SKPD Peta */}
				<SyncPetaEntityCard
					title='Master SKPD Peta'
					description='Daftar Satuan Kerja Perangkat Daerah (SKPD) dan unit kerja penatausahaan.'
					entity='skpd'
					filterParams={{ tahun: activeTahun }}
					tag='Referensi'
					isScraping={scrapeSkpd.isPending}
					isComparing={compareSkpd.isPending}
					isSyncing={syncSkpd.isPending}
					onScrap={async (filters) => {
						if (!(await guardPeta())) return;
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

				{/* 3. Belanja Sub Kegiatan (BL Sub Giat) */}
				<SyncPetaEntityCard
					title='Belanja Sub Kegiatan (DPA)'
					description='Daftar belanja sub kegiatan dan alokasi pagu DPA per SKPD berdasarkan jadwal.'
					entity='blSubGiat'
					requiresJadwal
					requiresSkpd
					filterParams={filterParams}
					tag='DPA'
					canSync={false}
					isScraping={scrapeBlSubGiat.isPending}
					isComparing={compareBlSubGiat.isPending}
					onScrap={async (filters) => {
						if (!(await guardPeta())) return;
						if (!filters.idSkpd) {
							throw new Error('SKPD wajib dipilih untuk scrape Belanja Sub Kegiatan.');
						}
						await scrapeBlSubGiat.mutateAsync({
							tahun: filters.tahun,
							idSkpd: filters.idSkpd,
							idJadwal: filters.idJadwal,
							idJadwalPeta: filters.idJadwalPeta
						});
					}}
					onCompare={async () => {
						await compareBlSubGiat.mutateAsync({ tahun: activeTahun });
					}}
				/>

				{/* 4. Rencana Anggaran Kas (RAK Belanja) */}
				<SyncPetaEntityCard
					title='Rencana Anggaran Kas (RAK)'
					description='Distribusi aliran kas bulanan per rekening belanja sub kegiatan DPA.'
					entity='rak'
					requiresJadwal
					requiresSkpd
					filterParams={filterParams}
					tag='Anggaran Kas'
					isScraping={scrapeRak.isPending}
					isComparing={compareRak.isPending}
					isSyncing={syncRak.isPending}
					onScrap={async (filters) => {
						if (!(await guardPeta())) return;
						if (!filters.idSkpd) {
							throw new Error('SKPD wajib dipilih untuk scrape RAK Belanja.');
						}
						await scrapeRak.mutateAsync({
							tahun: filters.tahun,
							idSkpd: filters.idSkpd,
							idJadwal: filters.idJadwal,
							idJadwalPeta: filters.idJadwalPeta
						});
					}}
					onCompare={async () => {
						await compareRak.mutateAsync({ tahun: activeTahun });
					}}
					onSync={async (filters) => {
						await syncRak.mutateAsync({
							tahun: filters.tahun,
							idJadwal: filters.idJadwal,
							idJadwalPeta: filters.idJadwalPeta,
							status: filters.syncStatus === 'all' ? 'all' : ['new', 'updated']
						});
					}}
				/>

				{/* 5. Surat Pertanggungjawaban (SPJ Fungsional) */}
				<SyncPetaEntityCard
					title='SPJ Belanja Fungsional'
					description='Realisasi belanja, pengembalian, dan pembukuan SPJ fungsional bulanan per SKPD.'
					entity='spj'
					requiresSkpd
					requiresBulan
					filterParams={filterParams}
					tag='Akuntansi'
					isScraping={scrapeSpj.isPending}
					isComparing={compareSpj.isPending}
					isSyncing={syncSpj.isPending}
					onScrap={async (filters) => {
						if (!(await guardPeta())) return;
						if (!filters.idSkpd) {
							throw new Error('SKPD wajib dipilih untuk scrape SPJ Fungsional.');
						}
						await scrapeSpj.mutateAsync({
							tahun: filters.tahun,
							idSkpd: filters.idSkpd,
							bulan: filters.bulan ?? new Date().getMonth() + 1
						});
					}}
					onCompare={async () => {
						await compareSpj.mutateAsync({ tahun: activeTahun });
					}}
					onSync={async (filters) => {
						await syncSpj.mutateAsync({
							tahun: filters.tahun,
							idSkpd: filters.idSkpd,
							status: filters.syncStatus === 'all' ? 'all' : ['new', 'updated']
						});
					}}
				/>
			</div>
		</div>
	);
};
