import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import type { ReportSettings } from '@/features/perencanaan/rka-laporan/types';
import { downloadBuffer } from '@/shared/utils/excel';
import type { LaporanRakGroup } from '../schema';
import type { RakExportOptions } from '../services/excel/rak-laporan';

export const useRakExportWorker = () => {
	const activeWorkerRef = useRef<Worker | null>(null);
	const [isExporting, setIsExporting] = useState(false);

	useEffect(() => {
		return () => {
			if (activeWorkerRef.current) {
				activeWorkerRef.current.terminate();
				activeWorkerRef.current = null;
			}
		};
	}, []);

	const exportRak = useCallback(
		(
			groups: LaporanRakGroup[],
			tahun: number,
			settings?: ReportSettings,
			namaSkpd?: string,
			options?: RakExportOptions
		) => {
			return new Promise<void>((resolve, reject) => {
				if (activeWorkerRef.current) {
					activeWorkerRef.current.terminate();
				}

				const isForm = Boolean(options?.emptyMonths);
				const label = isForm ? 'Form RAK' : 'RAK';
				setIsExporting(true);
				const toastId = toast.loading(`Sedang menyiapkan file Excel ${label}...`);

				const worker = new Worker(new URL('../services/excel/rak-export.worker.ts', import.meta.url), {
					type: 'module'
				});
				activeWorkerRef.current = worker;

				worker.onmessage = (
					e: MessageEvent<{ buffer: ArrayBuffer; fileName: string; error?: string }>
				) => {
					setIsExporting(false);
					if (e.data.error) {
						toast.error(`Gagal export Excel ${label}`, { id: toastId, description: e.data.error });
						reject(new Error(e.data.error));
					} else {
						downloadBuffer(e.data.buffer, e.data.fileName);
						toast.success(`Berhasil export Excel ${label}`, { id: toastId });
						resolve();
					}
					cleanup();
				};

				worker.onerror = (e) => {
					setIsExporting(false);
					toast.error('Terjadi kesalahan pada Export Worker', { id: toastId });
					reject(e.error || new Error('Terjadi kesalahan pada Export Worker'));
					cleanup();
				};

				const cleanup = () => {
					worker.terminate();
					if (activeWorkerRef.current === worker) {
						activeWorkerRef.current = null;
					}
				};

				worker.postMessage({ groups, tahun, settings, namaSkpd, options });
			});
		},
		[]
	);

	return { exportRak, isExporting };
};
