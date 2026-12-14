'use client';
import { FileSpreadsheetIcon } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

import { LaporanTemplate } from '@/features/perencanaan/rka-laporan/components/common/laporan-template';

export const RakPendapatanTab = () => {
	const searchParams = useSearchParams();
	const tahunString = searchParams?.get('tahun');
	const jadwalId = searchParams?.get('jadwalId') ?? undefined;
	const skpdId = searchParams?.get('skpdId') ?? undefined;

	const [tahun, setTahun] = useState(new Date().getFullYear());
	const [showReport, setShowReport] = useState(false);

	useEffect(() => {
		if (tahunString && !Number.isNaN(Number(tahunString))) {
			setTahun(Number(tahunString));
		}
	}, [tahunString]);

	// biome-ignore lint/correctness/useExhaustiveDependencies: Reset report view when props change
	useEffect(() => {
		setShowReport(false);
	}, [tahun, jadwalId, skpdId]);

	return (
		<LaporanTemplate
			canPrint={false}
			hasData={true}
			isFetching={false}
			isLandscape
			isPreviewDisabled={false}
			loadingText='Memuat data Laporan RAK Pendapatan...'
			onPreview={() => setShowReport(true)}
			onPrint={() => window.print()}
			showReport={showReport}
		>
			<RakPendapatanView skpdId={skpdId} tahun={tahun} />
		</LaporanTemplate>
	);
};

type RakPendapatanViewProps = { skpdId?: string; tahun: number };

export const RakPendapatanView = ({ tahun }: RakPendapatanViewProps) => {
	return (
		<div className='card text-muted-foreground flex flex-col items-center justify-center gap-3 py-16 text-center'>
			<FileSpreadsheetIcon className='size-12 stroke-1' />
			<div className='max-w-md space-y-1'>
				<h4 className='text-foreground text-lg font-semibold'>RAK Pendapatan SKPD</h4>
				<p className='text-sm'>
					Laporan RAK Pendapatan untuk tahun {tahun} belum dikonfigurasi. Form dan tabel akan segera
					dilengkapi.
				</p>
			</div>
		</div>
	);
};
