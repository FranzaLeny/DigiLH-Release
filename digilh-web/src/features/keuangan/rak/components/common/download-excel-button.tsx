'use client';

import { useQueryClient } from '@tanstack/react-query';
import { DownloadIcon } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { useReportSettings } from '@/features/perencanaan/rka-laporan/hooks';
import { Button } from '@/shared/components/ui/shadcn/button';
import { Spinner } from '@/shared/components/ui/shadcn/spinner';
import { QUERY_KEYS } from '../../constants';
import { useRakExportWorker } from '../../hooks/use-rak-export-worker';
import { getLaporanRak } from '../../service';

type DownloadExcelButtonProps = { jadwalId?: string | null; skpdId?: string | null; tahun: number };

export const DownloadExcelButton = ({ jadwalId, skpdId, tahun }: DownloadExcelButtonProps) => {
	const [isDownloading, setIsDownloading] = useState(false);
	const queryClient = useQueryClient();
	const { settings } = useReportSettings();
	const { exportRak, isExporting } = useRakExportWorker();

	const handleDownload = async () => {
		if (!skpdId || !jadwalId) return;
		try {
			setIsDownloading(true);

			// Fetch semua data RAK untuk SKPD dan Jadwal tanpa filter sub-kegiatan
			const res = await queryClient.query({
				queryKey: QUERY_KEYS.list({ skpdId, jadwalId }),
				queryFn: () => getLaporanRak({ skpdId, jadwalId })
			});

			if (!res?.items || res.items.length === 0) {
				toast.error('Tidak ada data RAK untuk diexport');
				return;
			}

			const namaSkpd = res.items[0]?.skpd || 'SKPD';
			await exportRak(res.items, tahun, settings, namaSkpd);
		} catch (error) {
			console.error(error);
			toast.error('Gagal mengunduh dokumen Excel RAK');
		} finally {
			setIsDownloading(false);
		}
	};

	const isDisabled = !jadwalId || !skpdId || isDownloading || isExporting;

	return (
		<Button
			className='cursor-pointer'
			disabled={isDisabled}
			onClick={handleDownload}
			variant='outline'
		>
			{isDownloading || isExporting ? (
				<Spinner className='size-4' />
			) : (
				<DownloadIcon className='size-4' />
			)}
			Excel
		</Button>
	);
};
