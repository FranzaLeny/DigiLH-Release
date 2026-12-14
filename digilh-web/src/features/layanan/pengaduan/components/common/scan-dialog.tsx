'use client';

import { Html5QrcodeScanner } from 'html5-qrcode';
import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { toast } from 'sonner';

import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle
} from '@/shared/components/ui/shadcn/dialog';
import { LAPOR_PATHNAME, PATHNAME } from '../../constants';

type ScanDialogProps = { open: boolean; onOpenChange: (open: boolean) => void; isPublic?: boolean };

export const ScanDialog = ({ open, onOpenChange, isPublic }: ScanDialogProps) => {
	const router = useRouter();
	const scannerRef = useRef<Html5QrcodeScanner | null>(null);

	useEffect(() => {
		if (open) {
			const timeoutId = setTimeout(() => {
				const element = document.getElementById('reader');
				if (element && !scannerRef.current) {
					const scanner = new Html5QrcodeScanner(
						'reader',
						{ fps: 10, qrbox: { width: 250, height: 250 } },
						false
					);

					scanner.render(
						(decodedText) => {
							try {
								const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

								if (uuidRegex.test(decodedText)) {
									toast.success('QR Code valid. Mengalihkan...');
									scanner.clear();
									onOpenChange(false);
									router.push(`${isPublic ? LAPOR_PATHNAME : PATHNAME}/${decodedText}`);
								} else {
									toast.error('QR Code tidak valid atau bukan dari aplikasi ini.');
								}
							} catch {
								toast.error('Gagal memproses QR Code.');
							}
						},
						() => {}
					);
					scannerRef.current = scanner;
				}
			}, 100);

			return () => {
				clearTimeout(timeoutId);
				if (scannerRef.current) {
					scannerRef.current.clear().catch(() => {});
					scannerRef.current = null;
				}
			};
		} else {
			if (scannerRef.current) {
				scannerRef.current.clear().catch(() => {});
				scannerRef.current = null;
			}
		}
	}, [open, router, onOpenChange, isPublic]);

	return (
		<Dialog onOpenChange={onOpenChange} open={open}>
			<DialogContent className='sm:max-w-md'>
				<DialogHeader>
					<DialogTitle>Scan QR Code Laporan</DialogTitle>
					<DialogDescription>Arahkan kamera ke QR Code pada bukti laporan.</DialogDescription>
				</DialogHeader>
				<div className='flex flex-col items-center justify-center p-4'>
					<div className='w-full overflow-hidden rounded-xl bg-white text-black' id='reader' />
				</div>
			</DialogContent>
		</Dialog>
	);
};
