'use client';

import { AlertTriangleIcon } from 'lucide-react';

import { Alert, AlertDescription, AlertTitle } from '@/shared/components/ui/shadcn/alert';
import { useGetSkpdPrerequisites } from '../../hooks';

type AlertSkpdPrerequisitesProps = {
	skpdId?: string | null;
	tahun?: number;
	requireKopSurat?: boolean;
	requirePegawai?: boolean;
	requireSubKegiatan?: boolean;
	requirePenomoranSt?: boolean;
	requirePenomoranSpd?: boolean;
	requirePenomoranSk?: boolean;
	className?: string;
};

export const AlertSkpdPrerequisites = ({
	skpdId,
	tahun,
	requireKopSurat,
	requirePegawai,
	requireSubKegiatan,
	requirePenomoranSt,
	requirePenomoranSpd,
	requirePenomoranSk,
	className
}: AlertSkpdPrerequisitesProps) => {
	const { data, isFetching } = useGetSkpdPrerequisites(skpdId, { tahun });

	if (!skpdId || isFetching || !data) return null;

	const missing: string[] = [];
	if (requireKopSurat && !data.hasKopSurat) missing.push('Kop Surat aktif');
	if (requirePegawai && !data.hasPegawai) missing.push('Pegawai aktif pada SKPD');
	if (requireSubKegiatan && !data.hasSubKegiatan) {
		missing.push(`Sub Kegiatan RKA (tahun ${data.tahun})`);
	}
	if (requirePenomoranSt && !data.hasPenomoranSt) {
		missing.push(`Buku Penomoran Surat Tugas/SPT aktif (tahun ${data.tahun})`);
	}
	if (requirePenomoranSpd && !data.hasPenomoranSpd) {
		missing.push(`Buku Penomoran SPD aktif (tahun ${data.tahun})`);
	}
	if (requirePenomoranSk && !data.hasPenomoranSk) {
		missing.push(`Buku Penomoran Surat Keluar aktif (tahun ${data.tahun})`);
	}

	if (missing.length === 0) return null;

	return (
		<Alert className={className} variant='destructive'>
			<AlertTriangleIcon className='size-4' />
			<AlertTitle>Prasyarat SKPD Belum Lengkap</AlertTitle>
			<AlertDescription>
				<p>SKPD yang dipilih belum memiliki data berikut:</p>
				<ul className='mt-1 list-disc pl-5'>
					{missing.map((item) => (
						<li key={item}>{item}</li>
					))}
				</ul>
			</AlertDescription>
		</Alert>
	);
};
