'use client';

import { useQueryClient } from '@tanstack/react-query';
import {
	Calendar,
	FileDown,
	FileText,
	Info,
	MapPin,
	RotateCcw,
	Sparkles,
	User
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';
import { toast } from 'sonner';

import { INITIAL_DEFAULT_VALUES } from '@/features/umum/kop-surat/constants';
import { useGetKopSuratDetail } from '@/features/umum/kop-surat/hooks';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { formatLongDate, formatRange } from '@/shared/utils/date';
import { resolveNomorSuratPreview } from '@/shared/utils/format';
import { QUERY_KEYS } from '../../constants';
import { useGetLaporanPerjalananDinas } from '../../hooks';
import { getLaporanPerjalananDinas } from '../../service';
import type { PerjalananDinas, PerjalananDinasLaporan } from '../../types';
import {
	generateLaporanPd,
	type LaporanPdData,
	mergeLaporanKopSurat
} from '../../utils/generate-laporan';

type LaporanFormProps = { data: PerjalananDinas; isModal?: boolean; onClose?: () => void };

export const LaporanForm = ({ data, onClose }: LaporanFormProps) => {
	const router = useRouter();
	const queryClient = useQueryClient();
	const { data: defaultKopSurat } = useGetKopSuratDetail({ id: 'default' });

	const [isExporting, setIsExporting] = useState(false);
	const [loadingMessage, setLoadingMessage] = useState('Memproses laporan...');

	// Subscribe ke cache QUERY_KEYS.laporan(data.id) secara reaktif
	const { data: queryLaporan } = useGetLaporanPerjalananDinas(data.id, undefined, {
		enabled: false
	});
	const laporanData =
		queryLaporan ?? queryClient.getQueryData<PerjalananDinasLaporan>(QUERY_KEYS.laporan(data.id));

	const isBusy = isExporting;

	const handleClose = useCallback(() => {
		if (onClose) {
			onClose();
		} else {
			router.back();
		}
	}, [onClose, router]);

	const buildPayload = useCallback((): LaporanPdData => {
		const kopSurat = mergeLaporanKopSurat(
			INITIAL_DEFAULT_VALUES,
			defaultKopSurat,
			data.spdKopSurat,
			data.kopSurat
		);

		return {
			dasar: data.dasar,
			noTemplate: data.noTemplate || data.penomoran?.template || null,
			noUrut: data.noUrut,
			spdNoTemplate: data.spdNoTemplate || data.spdPenomoran?.template || null,
			spdNoUrut: data.spdNoUrut,
			tanggalBerangkat: data.tanggalBerangkat,
			tanggalPulang: data.tanggalPulang,
			maksudPd: data.maksudPd,
			maksudPdLanjutan: data.maksudPdLanjutan,
			tujuan: data.tujuan,
			tempatTtd: data.tempatTtd,
			pelaksana: data.pelaksana,
			kopSurat,
			spdTanggal: data.spdTanggal,
			tanggal: data.tanggal,
			klasifikasi: data.klasifikasi,
			spdKlasifikasi: data.spdKlasifikasi,
			penomoran: data.penomoran,
			spdPenomoran: data.spdPenomoran
		};
	}, [data, defaultKopSurat]);

	// Helper pengambilan laporan via queryClient.query (cache-first jika regenerate = false)
	const fetchOrGetLaporan = useCallback(
		async (regenerate = false) => {
			if (regenerate) {
				const updated = await getLaporanPerjalananDinas(data.id, { regenerate: true });
				queryClient.setQueryData(QUERY_KEYS.laporan(data.id), updated);
				return updated;
			}

			return await queryClient.fetchQuery({
				queryKey: QUERY_KEYS.laporan(data.id),
				queryFn: ({ signal }) => getLaporanPerjalananDinas(data.id, { regenerate: false }, signal),
				staleTime: 1000 * 60 * 30
			});
		},
		[data.id, queryClient]
	);

	// 1. Download format standar (langsung pakai data perjalanan dinas tanpa AI)
	const handleDownloadStandar = async () => {
		setIsExporting(true);
		setLoadingMessage('Menyiapkan template dokumen standar...');
		try {
			const payload = buildPayload();
			await generateLaporanPd(payload, null);
			toast.success('Berhasil', { description: 'Dokumen laporan standar berhasil diunduh' });
		} catch {
			toast.error('Gagal', { description: 'Terjadi kesalahan saat mengunduh laporan standar' });
		} finally {
			setIsExporting(false);
		}
	};

	// 2. Download / Generate Laporan AI (cache-first jika sudah ada di TanStack Query)
	const handleDownloadAi = async () => {
		setIsExporting(true);
		setLoadingMessage(
			laporanData
				? 'Mengunduh dokumen laporan AI...'
				: 'Menyusun laporan perjalanan dinas dengan AI...'
		);
		try {
			const res = await fetchOrGetLaporan(false);
			if (res) {
				const payload = buildPayload();
				await generateLaporanPd(payload, res);
				toast.success('Berhasil', {
					description: laporanData
						? 'Dokumen laporan AI berhasil diunduh'
						: 'Laporan AI berhasil dimuat dan diunduh'
				});
			}
		} catch {
			toast.error('Gagal', { description: 'Terjadi kesalahan saat memproses laporan AI' });
		} finally {
			setIsExporting(false);
		}
	};

	// 3. Regenerate AI via queryClient.setQueryData (memperbarui cache yang sama)
	const handleRegenerateAi = async () => {
		setIsExporting(true);
		setLoadingMessage('Membuat ulang narasi laporan dengan AI terbaru...');
		try {
			const updated = await fetchOrGetLaporan(true);
			if (updated) {
				const payload = buildPayload();
				await generateLaporanPd(payload, updated);
				toast.success('Berhasil', { description: 'Laporan AI berhasil dibuat ulang dan diunduh' });
			}
		} catch {
			toast.error('Gagal', { description: 'Terjadi kesalahan saat meregenerate laporan AI' });
		} finally {
			setIsExporting(false);
		}
	};

	const effectiveNoTemplate = data.noTemplate || data.penomoran?.template || null;
	const effectiveSpdNoTemplate = data.spdNoTemplate || data.spdPenomoran?.template || null;

	const nomorSt =
		resolveNomorSuratPreview({
			template: data.noTemplate,
			penomoranTemplate: data.penomoran?.template,
			tanggal: data.tanggal,
			sifat: 'B',
			klasifikasiKode: data.klasifikasi?.kode,
			kode: data.penomoran?.kode,
			kodeSkpd: data.penomoran?.kodeSkpd,
			noUrut: data.noUrut,
			noPlaceholder: '... ...'
		}) || 'Belum bernomor';
	const nomorSpd =
		resolveNomorSuratPreview({
			template: data.spdNoTemplate,
			penomoranTemplate: data.spdPenomoran?.template,
			tanggal: data.spdTanggal,
			sifat: 'B',
			klasifikasiKode: data.spdKlasifikasi?.kode || data.klasifikasi?.kode,
			kode: data.spdPenomoran?.kode || data.penomoran?.kode,
			kodeSkpd: data.spdPenomoran?.kodeSkpd || data.penomoran?.kodeSkpd,
			noUrut: data.spdNoUrut,
			noPlaceholder: '... ...'
		}) || null;

	const tempatTujuan =
		data.tempatTujuan ||
		(data.tujuan?.length > 0 ? data.tujuan.map((t) => t.tujuan).join(', ') : '-');

	return (
		<>
			<LoadingOverlay isLoading={isBusy}>{loadingMessage}</LoadingOverlay>
			<div className='form-content *:min-w-full md:*:min-w-100'>
				{/* Ringkasan Data Perjalanan Dinas */}
				<div className='border-primary min-w-full! space-y-1 rounded-s-md border-s-4 ps-3'>
					<span className='text-muted-foreground text-xs font-medium'>Maksud Perjalanan</span>
					<p className='leading-relaxed'>
						{data.maksudPd}
						{data.maksudPdLanjutan && ` - ${data.maksudPdLanjutan}`}
					</p>
				</div>

				<div className='border-primary space-y-1 rounded-s-md border-s-4 ps-3'>
					<span className='text-muted-foreground text-xs font-medium'>Tujuan</span>
					<p className='text-foreground flex items-center gap-1.5 font-medium'>
						<MapPin className='text-primary size-3.5' />
						<span>{tempatTujuan}</span>
					</p>
				</div>

				<div className='border-primary space-y-1 rounded-s-md border-s-4 ps-3'>
					<span className='text-muted-foreground text-xs font-medium'>Waktu Pelaksanaan</span>
					<p className='flex items-center gap-1.5 text-sm'>
						<Calendar className='text-muted-foreground size-3.5' />
						<span>
							{formatRange({ startDate: data.tanggalBerangkat, endDate: data.tanggalPulang })} (
							{data.jumlahHari || 1} hari)
						</span>
					</p>
				</div>
				<div className='border-primary space-y-1 rounded-s-md border-s-4 ps-3'>
					<span className='text-muted-foreground text-xs font-medium'>Nomor Dokumen</span>
					{effectiveNoTemplate && (
						<>
							<p className='text-foreground font-medium'>ST: {nomorSt}</p>
							<p className='text-muted-foreground text-sm'>Tanggal: {formatLongDate(data.tanggal)}</p>
						</>
					)}
					{effectiveSpdNoTemplate && (
						<>
							<p className='text-foreground font-medium'>SPD: {nomorSpd}</p>
							<p className='text-muted-foreground text-sm'>Tanggal: {formatLongDate(data.spdTanggal)}</p>
						</>
					)}
				</div>
				<div className='border-primary space-y-1 rounded-s-md border-s-4 ps-3'>
					<span className='text-muted-foreground text-xs font-medium'>
						Pelaksana ({data.pelaksana?.length || 0})
					</span>
					<div className='flex flex-wrap gap-1'>
						{data.pelaksana?.map((p, idx) => (
							<span
								className='bg-secondary/80 text-secondary-foreground inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs'
								key={`${p.pegawaiId || idx}-${p.nomorUrut}`}
							>
								<User className='size-3' />
								{p.nama}
							</span>
						))}
					</div>
				</div>

				{/* Status Laporan AI */}
				{laporanData ? (
					<div className='border-primary/20 bg-primary/5 flex flex-col gap-2 rounded-lg border p-4'>
						<div className='flex items-center gap-2'>
							<Sparkles className='text-primary size-4' />
							<h4 className='text-primary text-sm font-semibold'>Laporan AI Sudah Tersedia</h4>
						</div>
						<p className='text-muted-foreground text-xs leading-relaxed'>
							Laporan naratif untuk perjalanan dinas ini sudah tersedia di sistem. Anda dapat mengunduh
							dokumen secara langsung atau membuat ulang narasi laporan menggunakan AI terbaru.
						</p>
					</div>
				) : (
					<div className='border-border bg-muted/10 flex flex-col gap-2 rounded-lg border p-4'>
						<div className='flex items-center gap-2'>
							<Info className='text-muted-foreground size-4' />
							<h4 className='text-foreground text-sm font-medium'>Opsi Pembuatan Laporan</h4>
						</div>
						<p className='text-muted-foreground text-xs leading-relaxed'>
							Pilih <strong>Unduh Standar</strong> untuk langsung menghasilkan laporan dari data perjalanan
							dinas tanpa narasi AI, atau pilih <strong>Generate Laporan (AI)</strong> untuk menyusun
							laporan lengkap otomatis dengan AI.
						</p>
					</div>
				)}

				{/* Action Buttons Toolbar */}
			</div>
			<div className='border-border mt-2 flex flex-wrap items-center justify-center gap-2 border-t p-4 md:justify-end'>
				<Button onClick={handleClose} type='button' variant='outline'>
					Tutup
				</Button>

				<Button disabled={isBusy} onClick={handleDownloadStandar} type='button' variant='outline'>
					<FileDown className='size-4' />
					Unduh Standar
				</Button>

				{laporanData ? (
					<>
						<Button disabled={isBusy} onClick={handleDownloadAi} type='button' variant='secondary'>
							<FileText className='size-4' />
							Unduh Dokumen AI
						</Button>

						<Button disabled={isBusy} onClick={handleRegenerateAi} type='button'>
							<RotateCcw className='size-4' />
							Regenerate AI
						</Button>
					</>
				) : (
					<Button disabled={isBusy} onClick={handleDownloadAi} type='button'>
						<Sparkles className='size-4' />
						Generate Laporan (AI)
					</Button>
				)}
			</div>
		</>
	);
};
