'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

import { createFilename, getInitials } from '@/shared/utils/text';
import { useGetLaporanPendapatanSkpd, useSyncReportSettings } from '../../hooks';
import { LaporanTemplate } from '../common/laporan-template';
import { PendapatanSkpdView } from '../common/pendapatan-skpd-view';

export const PendapatanSkpd = () => {
	const [showReport, setShowReport] = useState(false);
	const searchParams = useSearchParams();
	const jadwalId = searchParams?.get('jadwalId');
	const rkaSkpdId = searchParams?.get('rkaSkpdId');
	// biome-ignore lint/correctness/useExhaustiveDependencies: Reset report view when props change
	useEffect(() => {
		setShowReport(false);
	}, [jadwalId, rkaSkpdId]);

	const {
		data: pendapatanData,
		isFetching: isPendapatanFetching,
		error: pendapatanError
	} = useGetLaporanPendapatanSkpd(
		{ rkaSkpdId: rkaSkpdId || undefined },
		{ enabled: showReport && !!rkaSkpdId }
	);

	useSyncReportSettings(pendapatanData);

	const printTitle = useMemo(() => {
		const suffix = 'RKA Pendapatan';
		const kodeSkpd = pendapatanData?.rkaSkpd?.kodeSkpd || '';
		const singkatan = getInitials(pendapatanData?.rkaSkpd?.namaSkpd);
		return createFilename([singkatan, suffix, kodeSkpd], { maxLength: 150, truncateSuffix: '_' });
	}, [pendapatanData]);

	const handlePrint = () => {
		const originalTitle = document.title;
		document.title = printTitle;
		window.print();
		document.title = originalTitle;
	};

	const canPrint = showReport && !isPendapatanFetching && !!pendapatanData?.rincian?.length;
	const isTampilkanDisabled = !rkaSkpdId || isPendapatanFetching;

	return (
		<LaporanTemplate
			canPrint={canPrint}
			errorMessage={pendapatanError?.message}
			hasData={!!pendapatanData}
			isFetching={isPendapatanFetching}
			isPreviewDisabled={isTampilkanDisabled}
			onPreview={() => setShowReport(true)}
			onPrint={handlePrint}
			showReport={showReport}
		>
			{pendapatanData && (
				<PendapatanSkpdView
					data={pendapatanData}
					isJadwalPerubahan={pendapatanData.rkaJadwal?.isPerubahan === 1}
				/>
			)}
		</LaporanTemplate>
	);
};
