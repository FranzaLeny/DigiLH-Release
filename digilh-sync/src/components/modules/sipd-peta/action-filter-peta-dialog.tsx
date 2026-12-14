import type { PetaEntityActionFilterValues } from '@shared/types/peta-summary';
import { AlertCircleIcon, DownloadCloudIcon, Loader2Icon, UploadCloudIcon } from 'lucide-react';
import type React from 'react';
import { useEffect, useState } from 'react';

import { MonthPicker } from '@/components/modules/month-picker';
import {
	type JadwalPetaItemOption,
	JadwalPetaPicker
} from '@/components/modules/sipd-peta/jadwal-peta-picker';
import {
	type SkpdPetaItemOption,
	SkpdPetaPicker
} from '@/components/modules/sipd-peta/skpd-peta-picker';
import { Button } from '@/components/ui/shadcn/button';
import {
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle
} from '@/components/ui/shadcn/dialog';
import { Input } from '@/components/ui/shadcn/input';
import { Label } from '@/components/ui/shadcn/label';
import { cn } from '@/lib/utils';

export interface ActionFilterPetaDialogProps {
	isOpen: boolean;
	onClose: () => void;
	mode: 'scrap' | 'sync';
	title: string;
	requiresJadwal?: boolean;
	requiresSkpd?: boolean;
	requiresBulan?: boolean;
	initialTahun: number;
	initialJadwalId?: number;
	initialJadwalPetaId?: number;
	initialSkpdId?: number;
	initialBulan?: number;
	onConfirm: (filters: PetaEntityActionFilterValues) => Promise<void>;
	isSubmitting: boolean;
}

export const ActionFilterPetaDialog: React.FC<ActionFilterPetaDialogProps> = ({
	isOpen,
	onClose,
	mode,
	title,
	requiresJadwal = false,
	requiresSkpd = false,
	requiresBulan = false,
	initialTahun,
	initialJadwalId,
	initialJadwalPetaId,
	initialSkpdId,
	initialBulan = new Date().getMonth() + 1,
	onConfirm,
	isSubmitting
}) => {
	const [tahun, setTahun] = useState<number>(initialTahun);
	const [selectedJadwal, setSelectedJadwal] = useState<JadwalPetaItemOption | null>(
		initialJadwalPetaId || initialJadwalId
			? {
					idJadwal: initialJadwalId || initialJadwalPetaId || 0,
					idJadwalPeta: initialJadwalPetaId || initialJadwalId || 0,
					nama: `Jadwal (PETA: #${initialJadwalPetaId ?? '-'}, RI: #${initialJadwalId ?? '-'})`
				}
			: null
	);
	const [selectedSkpd, setSelectedSkpd] = useState<SkpdPetaItemOption | null>(
		initialSkpdId
			? { id: initialSkpdId, idSkpd: initialSkpdId, kode: '', nama: `SKPD #${initialSkpdId}` }
			: null
	);
	const [bulan, setBulan] = useState<number>(initialBulan);
	const [syncStatus, setSyncStatus] = useState<'new_updated' | 'all'>('new_updated');
	const [error, setError] = useState<string | null>(null);

	// Synchronize state when dialog opens
	useEffect(() => {
		if (isOpen) {
			setTahun(initialTahun);
			setSelectedJadwal(
				initialJadwalPetaId || initialJadwalId
					? {
							idJadwal: initialJadwalId || initialJadwalPetaId || 0,
							idJadwalPeta: initialJadwalPetaId || initialJadwalId || 0,
							nama: `Jadwal (PETA: #${initialJadwalPetaId ?? '-'}, RI: #${initialJadwalId ?? '-'})`
						}
					: null
			);
			setSelectedSkpd(
				initialSkpdId
					? { id: initialSkpdId, idSkpd: initialSkpdId, kode: '', nama: `SKPD #${initialSkpdId}` }
					: null
			);
			setBulan(initialBulan || new Date().getMonth() + 1);
			setSyncStatus('new_updated');
			setError(null);
		}
	}, [isOpen, initialTahun, initialJadwalId, initialJadwalPetaId, initialSkpdId, initialBulan]);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setError(null);

		if (!tahun || tahun < 2020 || tahun > 2035) {
			setError('Tahun anggaran tidak valid.');
			return;
		}

		if (requiresJadwal && !selectedJadwal?.idJadwalPeta && !selectedJadwal?.idJadwal) {
			setError('Jadwal pergeseran DPA wajib dipilih.');
			return;
		}

		if (requiresSkpd && !selectedSkpd?.idSkpd) {
			setError('SKPD wajib dipilih.');
			return;
		}

		if (requiresBulan && (!bulan || bulan < 1 || bulan > 12)) {
			setError('Bulan pembukuan tidak valid (1-12).');
			return;
		}

		try {
			await onConfirm({
				tahun: Number(tahun),
				idJadwal: selectedJadwal?.idJadwal,
				idJadwalPeta: selectedJadwal?.idJadwalPeta,
				idSkpd: selectedSkpd?.idSkpd,
				bulan: requiresBulan ? bulan : undefined,
				syncStatus: mode === 'sync' ? syncStatus : undefined
			});
			onClose();
		} catch (err: unknown) {
			setError(err instanceof Error ? err.message : String(err));
		}
	};

	const isScrap = mode === 'scrap';

	return (
		<Dialog open={isOpen} onOpenChange={(open) => !open && !isSubmitting && onClose()}>
			<DialogContent className='max-w-md p-6 sm:max-w-md'>
				<DialogHeader className='border-b pb-3'>
					<div className='flex items-center gap-2'>
						{isScrap ? (
							<DownloadCloudIcon className='text-primary size-5' />
						) : (
							<UploadCloudIcon className='text-primary size-5' />
						)}
						<DialogTitle className='text-base font-bold'>
							{isScrap ? 'Konfirmasi Scrap Data' : 'Konfirmasi Sync Data'}: {title}
						</DialogTitle>
					</div>
					<p className='text-muted-foreground mt-1 text-xs'>
						{isScrap
							? 'Tentukan parameter sebelum mengambil data dari SIPD Peta ke staging SQLite lokal.'
							: 'Tentukan opsi sebelum mengirim data staging lokal ke API Backend DigiLH.'}
					</p>
				</DialogHeader>

				<form onSubmit={handleSubmit} className='flex flex-col gap-4 py-2 text-xs'>
					{error && (
						<div className='bg-destructive/10 text-destructive border-destructive/20 flex items-center gap-2 rounded-lg border p-2.5'>
							<AlertCircleIcon className='size-4 shrink-0' />
							<span>{error}</span>
						</div>
					)}

					{/* 1. Tahun Anggaran */}
					<div className='flex flex-col gap-1.5'>
						<Label htmlFor='peta-tahun-input' className='text-xs font-semibold'>
							Tahun Anggaran
						</Label>
						<Input
							id='peta-tahun-input'
							type='number'
							value={tahun}
							onChange={(e) => setTahun(Number(e.target.value))}
							min={2020}
							max={2035}
							disabled={isSubmitting}
							required
							className='font-mono'
						/>
					</div>

					{/* 2. Jadwal Pergeseran DPA */}
					{requiresJadwal && (
						<div className='flex flex-col gap-1.5'>
							<JadwalPetaPicker
								tahun={tahun}
								selectedJadwal={selectedJadwal}
								onSelectJadwal={setSelectedJadwal}
								label={
									<span className='text-xs font-semibold'>
										Jadwal Pergeseran DPA <span className='text-destructive'>*</span>
									</span>
								}
							/>
							{selectedJadwal && (
								<div className='text-muted-foreground bg-muted/50 flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-[11px]'>
									<span>
										ID PETA: <strong className='text-foreground'>{selectedJadwal.idJadwalPeta}</strong>
									</span>
									<span className='text-muted-foreground/40'>|</span>
									<span>
										ID SIPD-RI: <strong className='text-foreground'>{selectedJadwal.idJadwal}</strong>
									</span>
								</div>
							)}
						</div>
					)}

					{/* 3. SKPD Peta */}
					{requiresSkpd && (
						<div className='flex flex-col gap-1.5'>
							<SkpdPetaPicker
								tahun={tahun}
								selectedSkpd={selectedSkpd}
								onSelectSkpd={setSelectedSkpd}
								label={
									<span className='text-xs font-semibold'>
										SKPD <span className='text-destructive'>*</span>
									</span>
								}
							/>
						</div>
					)}

					{/* 4. Bulan Pembukuan (SPJ) */}
					{requiresBulan && (
						<div className='flex flex-col gap-1.5'>
							<Label className='text-xs font-semibold'>
								Bulan Pembukuan <span className='text-destructive'>*</span>
							</Label>
							<MonthPicker selectedMonths={bulan} onToggleMonth={(m: number) => setBulan(m)} />
						</div>
					)}

					{/* 5. Status Sync Filter (Khusus Mode Sync) */}
					{!isScrap && (
						<div className='flex flex-col gap-2 border-t pt-2'>
							<Label className='text-xs font-semibold'>Opsi Status Data yang Disinkron</Label>
							<div className='grid grid-cols-2 gap-2'>
								<button
									type='button'
									onClick={() => setSyncStatus('new_updated')}
									disabled={isSubmitting}
									className={cn(
										'flex cursor-pointer flex-col gap-1 rounded-lg border p-2.5 text-left transition-all',
										syncStatus === 'new_updated'
											? 'border-primary bg-primary/10 text-primary ring-primary font-semibold ring-1'
											: 'border-border bg-card text-muted-foreground hover:bg-muted/50'
									)}
								>
									<span className='text-xs font-bold'>Hanya Baru & Diubah</span>
									<span className='text-muted-foreground text-[10px] leading-tight'>
										Direkomendasikan (lebih cepat & aman)
									</span>
								</button>

								<button
									type='button'
									onClick={() => setSyncStatus('all')}
									disabled={isSubmitting}
									className={cn(
										'flex cursor-pointer flex-col gap-1 rounded-lg border p-2.5 text-left transition-all',
										syncStatus === 'all'
											? 'border-amber-500 bg-amber-500/10 font-semibold text-amber-700 ring-1 ring-amber-500 dark:text-amber-400'
											: 'border-border bg-card text-muted-foreground hover:bg-muted/50'
									)}
								>
									<span className='text-xs font-bold'>Semua Data (Force)</span>
									<span className='text-muted-foreground text-[10px] leading-tight'>
										Kirim ulang seluruh baris termasuk yang synced
									</span>
								</button>
							</div>
						</div>
					)}

					<DialogFooter className='mt-2 gap-2 border-t pt-4'>
						<Button
							type='button'
							variant='outline'
							onClick={onClose}
							disabled={isSubmitting}
							className='cursor-pointer text-xs'
						>
							Batal
						</Button>
						<Button
							type='submit'
							variant={isScrap ? 'default' : 'default'}
							disabled={isSubmitting}
							className='cursor-pointer gap-1.5 text-xs'
						>
							{isSubmitting && <Loader2Icon className='size-3.5 animate-spin' />}
							<span>{isScrap ? 'Mulai Scraping' : 'Mulai Sinkronisasi'}</span>
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
};
