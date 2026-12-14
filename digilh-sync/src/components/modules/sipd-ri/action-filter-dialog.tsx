import type { EntityActionFilterValues } from '@shared/types/perencanaan-summary';
import { AlertCircleIcon, DownloadCloudIcon, Loader2Icon, UploadCloudIcon } from 'lucide-react';
import type React from 'react';
import { useEffect, useState } from 'react';

import {
	type JadwalItemOption,
	JadwalRiPicker,
	type SkpdRkaItemOption,
	SkpdRkaPicker,
	type SubGiatRkaItemOption,
	SubGiatRkaPicker
} from '@/components/modules';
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
import { useSession } from '@/hooks/use-session';
import { cn } from '@/lib/utils';

const STANDAR_HARGA_OPTIONS = [
	{ value: 'SSH', label: 'SSH (Standar Satuan Harga)', desc: 'Kelompok 1' },
	{ value: 'HSPK', label: 'HSPK (Harga Satuan Pokok Kegiatan)', desc: 'Kelompok 2' },
	{ value: 'ASB', label: 'ASB (Analisis Standar Belanja)', desc: 'Kelompok 3' },
	{ value: 'SBU', label: 'SBU (Standar Biaya Umum)', desc: 'Kelompok 4' },
	{ value: 'ALL', label: 'Semua Tipe / Kelompok', desc: 'SSH, HSPK, ASB, SBU' }
] as const;

type TipeStandarHarga = 'SSH' | 'HSPK' | 'ASB' | 'SBU' | 'ALL';

const toInitialJadwal = (id?: number): JadwalItemOption | null =>
	id ? { id, nama: `Jadwal #${id}` } : null;

const toInitialSkpd = (id?: number): SkpdRkaItemOption | null =>
	id ? { id, nama: `SKPD #${id}` } : null;

const toInitialSubGiat = (id?: number): SubGiatRkaItemOption | null =>
	id ? { id, kode: '', nama: `Sub Giat #${id}`, displayLabel: `Sub Giat #${id}` } : null;

interface LastSelectedRiFilters {
	jadwal?: JadwalItemOption | null;
	skpd?: SkpdRkaItemOption | null;
	subGiat?: SubGiatRkaItemOption | null;
}

const getLastFiltersKey = (tahun: number) => `sipd_ri_last_action_filters_${tahun}`;

const readLastFilters = (tahun: number): LastSelectedRiFilters => {
	try {
		const raw = localStorage.getItem(getLastFiltersKey(tahun));
		if (!raw) return {};
		return JSON.parse(raw) as LastSelectedRiFilters;
	} catch {
		return {};
	}
};

const writeLastFilters = (tahun: number, patch: LastSelectedRiFilters): void => {
	try {
		const prev = readLastFilters(tahun);
		localStorage.setItem(getLastFiltersKey(tahun), JSON.stringify({ ...prev, ...patch }));
	} catch {
		// Abaikan jika storage tidak tersedia
	}
};

const resolveInitialOption = <T extends { id: number }>(
	initialId: number | undefined,
	lastSelected: T | null | undefined,
	fallback: (id?: number) => T | null
): T | null => {
	if (initialId !== undefined) {
		return lastSelected?.id === initialId ? lastSelected : fallback(initialId);
	}
	return lastSelected ?? null;
};

export interface ActionFilterDialogProps {
	isOpen: boolean;
	onClose: () => void;
	mode: 'scrap' | 'sync';
	title: string;
	jadwal?: { isRequired?: boolean; initialId?: number };
	skpd?: { isRequired?: boolean; initialId?: number };
	subGiat?: { isRequired?: boolean; initialId?: number };
	tipeStandarHarga?: { isRequired?: boolean; initialTipe?: TipeStandarHarga };

	onConfirm: (filters: EntityActionFilterValues) => Promise<void>;
	isSubmitting: boolean;
}

export const ActionFilterDialog: React.FC<ActionFilterDialogProps> = ({
	isOpen,
	onClose,
	mode,
	title,
	jadwal,
	skpd,
	subGiat,
	tipeStandarHarga,
	onConfirm,
	isSubmitting
}) => {
	const { activeTahun } = useSession();

	const [tahun, setTahun] = useState<number>(activeTahun);
	const [selectedJadwal, setSelectedJadwal] = useState<JadwalItemOption | null>(() =>
		resolveInitialOption(jadwal?.initialId, readLastFilters(activeTahun).jadwal, toInitialJadwal)
	);
	const [selectedSkpd, setSelectedSkpd] = useState<SkpdRkaItemOption | null>(() =>
		resolveInitialOption(skpd?.initialId, readLastFilters(activeTahun).skpd, toInitialSkpd)
	);
	const [selectedSubGiat, setSelectedSubGiat] = useState<SubGiatRkaItemOption | null>(() =>
		resolveInitialOption(subGiat?.initialId, readLastFilters(activeTahun).subGiat, toInitialSubGiat)
	);
	const [selectedTipeStandarHarga, setSelectedTipeStandarHarga] = useState<TipeStandarHarga>(
		tipeStandarHarga?.initialTipe || 'SSH'
	);
	const [syncStatus, setSyncStatus] = useState<'new_updated' | 'all'>('new_updated');
	const [error, setError] = useState<string | null>(null);

	// Sinkronisasi state saat dialog dibuka kembali
	useEffect(() => {
		if (isOpen) {
			const lastFilters = readLastFilters(activeTahun);
			setTahun(activeTahun);
			setSelectedJadwal(resolveInitialOption(jadwal?.initialId, lastFilters.jadwal, toInitialJadwal));
			setSelectedSkpd(resolveInitialOption(skpd?.initialId, lastFilters.skpd, toInitialSkpd));
			setSelectedSubGiat(
				resolveInitialOption(subGiat?.initialId, lastFilters.subGiat, toInitialSubGiat)
			);
			setSelectedTipeStandarHarga(tipeStandarHarga?.initialTipe || 'SSH');
			setSyncStatus('new_updated');
			setError(null);
		}
	}, [
		isOpen,
		activeTahun,
		jadwal?.initialId,
		skpd?.initialId,
		subGiat?.initialId,
		tipeStandarHarga?.initialTipe
	]);

	const hasMissingRequired =
		(Boolean(jadwal?.isRequired) && !selectedJadwal?.id) ||
		(Boolean(skpd?.isRequired) && !selectedSkpd?.id) ||
		(Boolean(subGiat?.isRequired) && !selectedSubGiat?.id) ||
		(Boolean(tipeStandarHarga?.isRequired) && !selectedTipeStandarHarga);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setError(null);

		if (!tahun || tahun < 2020 || tahun > 2035) {
			setError('Tahun anggaran tidak valid.');
			return;
		}

		if (jadwal?.isRequired && !selectedJadwal?.id) {
			setError('Jadwal anggaran wajib dipilih untuk data RKA.');
			return;
		}

		if (skpd?.isRequired && !selectedSkpd?.id) {
			setError('SKPD / Unit Kerja wajib dipilih.');
			return;
		}

		if (subGiat?.isRequired && !selectedSubGiat?.id) {
			setError('Sub Kegiatan wajib dipilih.');
			return;
		}

		if (tipeStandarHarga?.isRequired && !selectedTipeStandarHarga) {
			setError('Tipe / Kelompok Standar Harga wajib dipilih.');
			return;
		}

		try {
			await onConfirm({
				tahun: Number(tahun),
				idJadwal: selectedJadwal?.id,
				idSkpd: selectedSkpd?.id,
				idSubGiat: selectedSubGiat?.id,
				tipeStandarHarga: tipeStandarHarga ? selectedTipeStandarHarga : undefined,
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
							? 'Tentukan filter sebelum mengambil data dari SIPD-RI ke staging database lokal.'
							: 'Tentukan filter sebelum mengirim data staging lokal ke API Backend DigiLH.'}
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
						<Label htmlFor='tahun-input' className='text-xs font-semibold'>
							Tahun Anggaran
						</Label>
						<Input
							id='tahun-input'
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

					{/* 1.1 Tipe / Kelompok Standar Harga (jika entitas Standar Harga) */}
					{tipeStandarHarga && (
						<div className='flex flex-col gap-1.5'>
							<Label className='text-xs font-semibold'>
								Tipe / Kelompok Standar Harga{' '}
								{tipeStandarHarga.isRequired && <span className='text-destructive'>*</span>}
							</Label>
							<div className='grid grid-cols-1 gap-1.5 sm:grid-cols-2'>
								{STANDAR_HARGA_OPTIONS.map((opt) => (
									<button
										key={opt.value}
										type='button'
										onClick={() => setSelectedTipeStandarHarga(opt.value)}
										disabled={isSubmitting}
										className={cn(
											'flex flex-col gap-0.5 rounded-lg border px-2.5 py-1.5 text-left transition-all',
											selectedTipeStandarHarga === opt.value
												? 'border-primary bg-primary/10 text-primary font-semibold'
												: 'border-border bg-card text-muted-foreground hover:bg-muted/50'
										)}
									>
										<span className='text-xs'>{opt.label}</span>
										<span className='text-muted-foreground text-[10px] font-normal'>{opt.desc}</span>
									</button>
								))}
							</div>
						</div>
					)}

					{/* 2. Jadwal Anggaran (jika entitas RKA) */}
					{jadwal && (
						<div className='flex flex-col gap-1.5'>
							<JadwalRiPicker
								tahun={tahun}
								selectedJadwal={selectedJadwal}
								onSelectJadwal={(jadwalOption) => {
									setSelectedJadwal(jadwalOption);
									writeLastFilters(tahun, { jadwal: jadwalOption });
								}}
								label={
									<span className='text-xs font-semibold'>
										Jadwal Anggaran{' '}
										{jadwal.isRequired ? <span className='text-destructive'>*</span> : '(Opsional)'}
									</span>
								}
								placeholder='Pilih Jadwal Anggaran SIPD-RI...'
							/>
						</div>
					)}

					{/* 3. SKPD (jika entitas RKA yang mendukung SKPD) */}
					{skpd && (
						<div className='flex flex-col gap-1.5'>
							<SkpdRkaPicker
								idJadwal={selectedJadwal?.id}
								selectedSkpd={selectedSkpd}
								onSelectSkpd={(skpdOption) => {
									setSelectedSkpd(skpdOption);
									setSelectedSubGiat(null);
									writeLastFilters(tahun, { skpd: skpdOption, subGiat: null });
								}}
								label={
									<span className='text-xs font-semibold'>
										SKPD / Unit Kerja{' '}
										{skpd.isRequired ? <span className='text-destructive'>*</span> : '(Opsional)'}
									</span>
								}
								description={
									skpd.isRequired
										? 'Pilih SKPD / Unit Kerja yang akan diproses'
										: 'Kosongkan jika ingin memproses seluruh SKPD'
								}
								placeholder='Semua SKPD / Cari SKPD...'
							/>
						</div>
					)}

					{/* 3.1 Sub Kegiatan (jika entitas RKA yang mendukung filter Sub Kegiatan) */}
					{subGiat && (
						<div className='flex flex-col gap-1.5'>
							<SubGiatRkaPicker
								idJadwal={selectedJadwal?.id}
								idSkpd={selectedSkpd?.id}
								selectedSubGiat={selectedSubGiat}
								onSelectSubGiat={(subGiatOption) => {
									setSelectedSubGiat(subGiatOption);
									writeLastFilters(tahun, { subGiat: subGiatOption });
								}}
								label={
									<span className='text-xs font-semibold'>
										Sub Kegiatan{' '}
										{subGiat.isRequired ? <span className='text-destructive'>*</span> : '(Opsional)'}
									</span>
								}
								description={
									subGiat.isRequired
										? 'Pilih Sub Kegiatan yang akan diproses'
										: 'Kosongkan jika ingin memproses seluruh Sub Kegiatan di SKPD terpilih'
								}
								placeholder='Semua Sub Kegiatan / Cari Sub Kegiatan...'
								disabled={isSubmitting || !selectedSkpd?.id}
							/>
						</div>
					)}

					{/* 4. Opsi Status Sinkronisasi (Hanya saat mode Sync) */}
					{!isScrap && (
						<div className='flex flex-col gap-2 border-t pt-1'>
							<Label className='text-xs font-semibold'>Status Data yang Dikirim</Label>
							<div className='grid grid-cols-2 gap-2'>
								<button
									type='button'
									onClick={() => setSyncStatus('new_updated')}
									disabled={isSubmitting}
									className={cn(
										'flex flex-col gap-0.5 rounded-lg border p-2.5 text-left transition-all',
										syncStatus === 'new_updated'
											? 'border-primary bg-primary/10 text-primary font-semibold'
											: 'border-border bg-card text-muted-foreground hover:bg-muted/50'
									)}
								>
									<span className='text-xs'>Data Baru & Diubah</span>
									<span className='text-muted-foreground text-[10px] font-normal'>Rekomendasi (Cepat)</span>
								</button>

								<button
									type='button'
									onClick={() => setSyncStatus('all')}
									disabled={isSubmitting}
									className={cn(
										'flex flex-col gap-0.5 rounded-lg border p-2.5 text-left transition-all',
										syncStatus === 'all'
											? 'border-primary bg-primary/10 text-primary font-semibold'
											: 'border-border bg-card text-muted-foreground hover:bg-muted/50'
									)}
								>
									<span className='text-xs'>Semua Data</span>
									<span className='text-muted-foreground text-[10px] font-normal'>
										Force Sync (Semua item)
									</span>
								</button>
							</div>
						</div>
					)}

					<DialogFooter className='mt-2 flex items-center justify-end gap-2 border-t pt-3'>
						<Button type='button' variant='outline' size='sm' onClick={onClose} disabled={isSubmitting}>
							Batal
						</Button>
						<Button
							type='submit'
							variant='default'
							size='sm'
							disabled={isSubmitting || hasMissingRequired}
							className='gap-1.5'
						>
							{isSubmitting ? (
								<Loader2Icon className='size-3.5 animate-spin' />
							) : isScrap ? (
								<DownloadCloudIcon className='size-3.5' />
							) : (
								<UploadCloudIcon className='size-3.5' />
							)}
							<span>{isScrap ? 'Mulai Scrap' : 'Mulai Sync'}</span>
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
};
