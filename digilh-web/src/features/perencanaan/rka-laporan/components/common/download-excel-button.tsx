'use client';

import { useQueryClient } from '@tanstack/react-query';
import { ChevronDownIcon, DownloadIcon, FileSpreadsheetIcon } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { QUERY_KEYS as RAK_QUERY_KEYS } from '@/features/keuangan/rak/constants';
import { useRakExportWorker } from '@/features/keuangan/rak/hooks/use-rak-export-worker';
import { getFormRakPerencanaan } from '@/features/keuangan/rak/service';
import { Button } from '@/shared/components/ui/shadcn/button';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger
} from '@/shared/components/ui/shadcn/dropdown-menu';
import { Spinner } from '@/shared/components/ui/shadcn/spinner';
import { QUERY_KEYS } from '../../constants';
import { useReportSettings } from '../../hooks';
import { useRkaExportWorker } from '../../hooks/use-rka-export-worker';
import { getLaporanBlSubGiat, getLaporanPendapatanSkpd } from '../../services';

type DownloadExcelButtonProps = {
	jadwalId?: string | null;
	rkaSkpdId?: string | null;
	tahun?: number;
};

export const DownloadExcelButton = ({ jadwalId, rkaSkpdId, tahun }: DownloadExcelButtonProps) => {
	const [isDownloading, setIsDownloading] = useState(false);
	const queryClient = useQueryClient();
	const { settings } = useReportSettings();
	const { exportRka } = useRkaExportWorker();
	const { exportRak, isExporting: isExportingRak } = useRakExportWorker();

	const handleDownloadRka = async () => {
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

	const handleDownloadFormRak = async () => {
		if (!rkaSkpdId) return;
		try {
			setIsDownloading(true);

			const res = await queryClient.query({
				queryKey: RAK_QUERY_KEYS.formPerencanaan({ rkaSkpdId }),
				queryFn: () => getFormRakPerencanaan({ rkaSkpdId })
			});

			if (!res?.items || res.items.length === 0) {
				toast.error('Tidak ada data perencanaan bernilai pagu untuk dibuat Form RAK');
				return;
			}

			const firstItem = res.items[0];
			const resolvedTahun = firstItem?.tahun || tahun || new Date().getFullYear();
			const namaSkpd = firstItem?.skpd || 'SKPD';
			const subTahapLabel = firstItem?.isPerubahan === 1 ? 'PERGESERAN' : 'RAK';

			await exportRak(res.items, resolvedTahun, settings, namaSkpd, {
				emptyMonths: true,
				subTahapLabel
			});
		} catch (error) {
			console.error(error);
			toast.error('Gagal mengunduh Form RAK Excel');
		} finally {
			setIsDownloading(false);
		}
	};

	const isBusy = isDownloading || isExportingRak;
	const isDisabled = !jadwalId || !rkaSkpdId || isBusy;

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				disabled={isDisabled}
				render={
					<Button
						className='bg-green-600 font-semibold text-white shadow-sm transition-all duration-200 hover:bg-green-700'
						disabled={isDisabled}
					>
						{isBusy ? <Spinner className='size-4' /> : <DownloadIcon className='size-4' />}
						Excel
						<ChevronDownIcon className='size-4' />
					</Button>
				}
			/>
			<DropdownMenuContent align='end' className='w-52'>
				<DropdownMenuItem className='cursor-pointer' onClick={handleDownloadRka}>
					<FileSpreadsheetIcon className='size-4' />
					Excel RKA
				</DropdownMenuItem>
				<DropdownMenuItem className='cursor-pointer' onClick={handleDownloadFormRak}>
					<FileSpreadsheetIcon className='size-4' />
					Form RAK (Kosong)
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
};
