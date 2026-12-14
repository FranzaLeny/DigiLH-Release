'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

import { createFilename, getInitials } from '@/shared/utils/text';
import { useGetLaporanRingkasanSkpd, useSyncReportSettings } from '../../hooks';
import { LaporanTemplate } from '../common/laporan-template';
import { RingkasanSkpdView } from '../common/ringkasan-skpd-view';

export const RingkasanSkpd = () => {
	const [showReport, setShowReport] = useState(false);
	const searchParams = useSearchParams();
	const jadwalId = searchParams?.get('jadwalId');
	const rkaSkpdId = searchParams?.get('rkaSkpdId');
	// biome-ignore lint/correctness/useExhaustiveDependencies: Reset report view when props change
	useEffect(() => {
		setShowReport(false);
	}, [jadwalId, rkaSkpdId]);

	const {
		data: ringkasanData,
		isFetching: isRingkasanFetching,
		error: ringkasanError
	} = useGetLaporanRingkasanSkpd(
		{ rkaSkpdId: rkaSkpdId || undefined },
		{ enabled: showReport && !!rkaSkpdId }
	);

	useSyncReportSettings(ringkasanData);

	const printTitle = useMemo(() => {
		const suffix = 'RKA SKPD';
		const kodeSkpd = ringkasanData?.rkaSkpd?.kodeSkpd || '';
		const singkatan = getInitials(ringkasanData?.rkaSkpd?.namaSkpd);
		return createFilename([singkatan, suffix, kodeSkpd], { maxLength: 150, truncateSuffix: '_' });
	}, [ringkasanData]);

	const handlePrint = () => {
		const originalTitle = document.title;
		document.title = printTitle;
		window.print();
		document.title = originalTitle;
	};

	const canPrint = showReport && !isRingkasanFetching && !!ringkasanData?.ringkasanList?.length;
	const isTampilkanDisabled = !rkaSkpdId || isRingkasanFetching;

	return (
		<LaporanTemplate
			canPrint={canPrint}
			errorMessage={ringkasanError?.message}
			hasData={!!ringkasanData}
			isFetching={isRingkasanFetching}
			isPreviewDisabled={isTampilkanDisabled}
			onPreview={() => setShowReport(true)}
			onPrint={handlePrint}
			showReport={showReport}
		>
			{ringkasanData && (
				<RingkasanSkpdView
					data={ringkasanData}
					isJadwalPerubahan={ringkasanData.rkaJadwal?.isPerubahan === 1}
				/>
			)}
		</LaporanTemplate>
	);
};
