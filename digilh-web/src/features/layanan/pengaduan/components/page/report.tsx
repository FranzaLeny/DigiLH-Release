'use client';

import { DownloadIcon, EyeIcon, PrinterIcon, SearchIcon } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import QRCode from 'qrcode';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { useEmailPengaduan, useGetPengaduanDetail } from '@/features/layanan/pengaduan/hooks';
import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { useGetKopSuratDetail } from '@/features/umum/kop-surat/hooks';
import { Link } from '@/shared/components/ui/link';
import { Button } from '@/shared/components/ui/shadcn/button';
import { ButtonGroup } from '@/shared/components/ui/shadcn/button-group';
import { Input } from '@/shared/components/ui/shadcn/input';
import { formatLongDate, formatLongDateTime } from '@/shared/utils/date';
import { getPengaduanActions } from '../../service';
import { DetailPengaduan } from '../common/detail';

export const PengaduanReportPage = () => {
	const { laporId } = useParams<{ laporId: string }>();
	const { back } = useRouter();
	const { email, setEmail } = useEmailPengaduan(laporId);
	const { data, isFetching } = useGetPengaduanDetail(laporId, { email: email });
	const { data: kopSuratDefault } = useGetKopSuratDetail({ id: 'default' });
	const [qrCodeUrl, setQrCodeUrl] = useState<string>('');
	const { user, isPending } = useSessionContext();
	useEffect(() => {
		if (data) {
			QRCode.toDataURL(data.id)
				.then((url) => {
					setQrCodeUrl(url);
				})
				.catch(() => {
					toast.error('Gagal membuat QR Code');
				});
		}
	}, [data]);

	const handlePrint = () => {
		window.print();
	};

	const handleDownloadQr = () => {
		if (qrCodeUrl && data) {
			const canvas = document.createElement('canvas');
			const ctx = canvas.getContext('2d');
			const img = new Image();

			img.onload = () => {
				canvas.width = 600;
				canvas.height = 750;

				if (ctx) {
					ctx.fillStyle = '#ffffff';
					ctx.fillRect(0, 0, canvas.width, canvas.height);

					ctx.fillStyle = '#000000';
					ctx.textAlign = 'center';

					ctx.font = 'bold 24px Arial';
					ctx.fillText((kopSuratDefault?.topBaris1 || '').toUpperCase(), canvas.width / 2, 50);

					ctx.font = 'bold 20px Arial';
					ctx.fillText((kopSuratDefault?.topBaris2 || '').toUpperCase(), canvas.width / 2, 80);

					const qrSize = 400;
					const qrX = (canvas.width - qrSize) / 2;
					const qrY = 110;
					ctx.drawImage(img, qrX, qrY, qrSize, qrSize);

					ctx.font = 'bold 22px Arial';
					ctx.fillText('BUKTI LAPORAN DIGITAL', canvas.width / 2, qrY + qrSize + 50);

					ctx.font = '16px Arial';
					const reportDate = formatLongDate(data.createdAt);
					ctx.fillText(`Tanggal Lapor: ${reportDate}`, canvas.width / 2, qrY + qrSize + 80);

					const downloadDate = formatLongDateTime(new Date());
					ctx.fillText(`Diunduh pada: ${downloadDate}`, canvas.width / 2, qrY + qrSize + 110);

					const link = document.createElement('a');
					link.download = `Bukti-Lapor-${data.id}.png`;
					link.href = canvas.toDataURL('image/png');
					link.click();
				}
			};

			img.src = qrCodeUrl;
		}
	};

	if (isFetching) return <div className='flex h-screen items-center justify-center'>Loading...</div>;
	if (!data) return null;

	const handleEmailChange = (e: React.SubmitEvent) => {
		e.preventDefault();
		const email = e.target.email.value;
		const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
		if (!emailRegex.test(email)) {
			toast.error('Email tidak valid');
			return;
		}
		setEmail(laporId, email);
	};

	const canGoToDetail =
		!isPending && getPengaduanActions({ status: data.status, userRole: user?.role }).has('view');

	return (
		<div className='mx-auto h-fit h-fit min-h-screen w-fit space-y-2 print:p-0'>
			<div className='sticky top-14 z-10 flex flex-col flex-wrap gap-3 rounded p-2 backdrop-blur-lg md:flex-row md:gap-6 print:hidden'>
				<form className='md:grow' onSubmit={handleEmailChange}>
					<ButtonGroup className='w-full'>
						<Input
							className='w-full grow'
							defaultValue={email}
							name='email'
							placeholder='Masukkan email pelapor'
						/>
						<Button aria-label='Search' type='submit' variant='outline'>
							<SearchIcon />
						</Button>
					</ButtonGroup>
				</form>
				<div className='flex items-center gap-1'>
					<Button onClick={back} variant='destructive'>
						Kembali
					</Button>
					<Button onClick={handlePrint} variant='default'>
						<PrinterIcon className='size-4' />
						Cetak
					</Button>
					<Button disabled={!qrCodeUrl} onClick={handleDownloadQr} variant='default'>
						<DownloadIcon className='size-4' />
						Unduh
					</Button>
					{canGoToDetail && (
						<Button
							nativeButton={false}
							render={<Link href={`/layanan/pengaduan/${data.id}/view`} prefetch={false} />}
						>
							<EyeIcon className='size-4' />
							Detail
						</Button>
					)}
				</div>
			</div>
			<div className='text-muted-foreground text-center text-sm print:hidden'>
				Masukkan email pelapor untuk mendapatkan bukti laporan dan mengecek status laporan
			</div>
			<DetailPengaduan data={data} qrCodeUrl={qrCodeUrl} />
		</div>
	);
};
