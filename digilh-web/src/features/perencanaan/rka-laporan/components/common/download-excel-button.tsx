'use client';

import { useQueryClient } from '@tanstack/react-query';
import { DownloadIcon } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/shared/components/ui/shadcn/button';
import { Spinner } from '@/shared/components/ui/shadcn/spinner';
import { QUERY_KEYS } from '../../constants';
import { useReportSettings } from '../../hooks';
import { useRkaExportWorker } from '../../hooks/use-rka-export-worker';
import { getLaporanBlSubGiat, getLaporanPendapatanSkpd } from '../../services';

type DownloadExcelButtonProps = { jadwalId?: string | null; rkaSkpdId?: string | null };

export const DownloadExcelButton = ({ jadwalId, rkaSkpdId }: DownloadExcelButtonProps) => {
	const [isDownloading, setIsDownloading] = useState(false);
	const queryClient = useQueryClient();
	const { settings } = useReportSettings();
	const { exportRka } = useRkaExportWorker();

	const handleDownload = async () => {
		if (!rkaSkpdId) return;
		try {
			setIsDownloading(true);

			const [pendapatan, dataSubKegiatan] = await Promise.all([
				queryClient.query({
					queryKey: QUERY_KEYS.pendapatan({ rkaSkpdId }),
					queryFn: ({ signal }) => getLaporanPendapatanSkpd({ rkaSkpdId }, signal)
				}),
				queryClient.query({
					queryKey: QUERY_KEYS.subKegiatan({ rkaSkpdId, withZeroData: true }),
					queryFn: ({ signal }) => getLaporanBlSubGiat({ rkaSkpdId, withZeroData: true }, signal)
				})
			]);

			const isPerubahan = settings?.showAs === 'perubahan';
			// await exportRka(
			// 	{ pendapatan, dataSubKegiatan, laporanItems: ['rekapBl', 'rincian'] },
			// 	isPerubahan,
			// 	settings
			// );
			await exportRka(
				{ pendapatan, dataSubKegiatan, laporanItems: 'all', withEmpty: true },
				isPerubahan,
				settings
			);
			toast.success('Berhasil mengunduh dokumen RKA');
		} catch (error) {
			console.error(error);
			toast.error('Gagal mengunduh dokumen RKA');
		} finally {
			setIsDownloading(false);
		}
	};

	const isDisabled = !jadwalId || !rkaSkpdId || isDownloading;

	return (
		<Button
			className='cursor-pointer bg-green-600 font-semibold text-white shadow-sm transition-all duration-200 hover:bg-green-700'
			disabled={isDisabled}
			onClick={handleDownload}
		>
			{isDownloading ? <Spinner className='size-4' /> : <DownloadIcon className='size-4' />}
			Excel
		</Button>
	);
};
