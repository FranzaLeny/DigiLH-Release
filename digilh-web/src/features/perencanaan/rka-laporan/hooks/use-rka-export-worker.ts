import { useCallback, useEffect, useRef } from 'react';

import { downloadBuffer } from '@/shared/utils/excel';
import type { LapRkaPendapatan, LapRkaSubGiat, ReportSettings } from '../types';

type ExportPayload = {
	pendapatan?: LapRkaPendapatan;
	dataSubKegiatan?: LapRkaSubGiat;
	laporanItems?: 'all' | ('skpd' | 'rekapBl' | 'rincian' | 'pendapatan')[];
	withEmpty?: boolean;
};

export const useRkaExportWorker = () => {
	// Simpan referensi ke active worker agar bisa di-terminate saat unmount
	const activeWorkerRef = useRef<Worker | null>(null);

	useEffect(() => {
		// Cleanup jika pengguna berpindah halaman saat proses generasi file masih berjalan
		return () => {
			if (activeWorkerRef.current) {
				activeWorkerRef.current.terminate();
				activeWorkerRef.current = null;
			}
		};
	}, []);

	const exportRka = useCallback(
		(payload: ExportPayload, isPerubahan: boolean, settings?: ReportSettings) => {
			return new Promise<void>((resolve, reject) => {
				// Matikan worker sebelumnya jika ada proses menggantung
				if (activeWorkerRef.current) {
					activeWorkerRef.current.terminate();
				}

				const worker = new Worker(new URL('../services/excel/rka-export.worker.ts', import.meta.url), {
					type: 'module'
				});
				activeWorkerRef.current = worker;

				worker.onmessage = (
					e: MessageEvent<{ buffer: ArrayBuffer; fileName: string; error?: string }>
				) => {
					if (e.data.error) {
						reject(new Error(e.data.error));
					} else {
						// Pastikan data e.data.buffer yang diterima adalah ArrayBuffer murni
						downloadBuffer(e.data.buffer, e.data.fileName);
						resolve();
					}
					cleanup();
				};

				worker.onerror = (e) => {
					reject(e.error || new Error('Terjadi kesalahan pada Export Worker'));
					cleanup();
				};

				const cleanup = () => {
					worker.terminate();
					if (activeWorkerRef.current === worker) {
						activeWorkerRef.current = null;
					}
				};

				worker.postMessage({ payload, isPerubahan, settings });
			});
		},
		[]
	);

	return { exportRka };
};
