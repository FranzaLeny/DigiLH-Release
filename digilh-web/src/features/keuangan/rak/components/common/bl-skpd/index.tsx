'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

import { LaporanTemplate } from '@/features/perencanaan/rka-laporan/components/common/laporan-template';
import { useLaporanRak } from '../../../hooks';
import { BlSkpdItem } from './bl-skpd-item';

export const RakBlSkpdTab = () => {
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

	const { data, isFetching, error } = useLaporanRak(
		{ skpdId, jadwalId },
		{ enabled: showReport && !!skpdId && !!jadwalId }
	);

	const isTampilkanDisabled = !jadwalId || !skpdId || isFetching;
	const hasData = (data?.items?.length ?? 0) > 0;
	const canPrint = showReport && !isFetching && hasData;

	return (
		<LaporanTemplate
			canPrint={canPrint}
			errorMessage={error?.message}
			hasData={hasData}
			isFetching={isFetching}
			isLandscape
			isPreviewDisabled={isTampilkanDisabled}
			loadingText='Memuat data Laporan RAK Rekap Belanja SKPD...'
			onPreview={() => setShowReport(true)}
			onPrint={() => window.print()}
			showReport={showReport}
		>
			<BlSkpdItem groups={data?.items || []} tahun={tahun} />
		</LaporanTemplate>
	);
};
