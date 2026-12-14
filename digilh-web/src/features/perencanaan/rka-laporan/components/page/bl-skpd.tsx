'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

import { createFilename, getInitials } from '@/shared/utils/text';
import { useGetLaporanBlSkpd, useSyncReportSettings } from '../../hooks';
import { BlSkpdView } from '../common/bl-skpd-view';
import { LaporanTemplate } from '../common/laporan-template';

export const BlSkpd = () => {
	const [showReport, setShowReport] = useState(false);
	const searchParams = useSearchParams();
	const jadwalId = searchParams?.get('jadwalId');
	const rkaSkpdId = searchParams?.get('rkaSkpdId');
	const subSkpdId = searchParams?.get('subSkpdId');
	// biome-ignore lint/correctness/useExhaustiveDependencies: Reset report view when props change
	useEffect(() => {
		setShowReport(false);
	}, [jadwalId, rkaSkpdId, subSkpdId]);

	const {
		data: blSkpdData,
		isFetching: isBlSkpdFetching,
		error: blSkpdError
	} = useGetLaporanBlSkpd(
		{ rkaSkpdId: rkaSkpdId || undefined, subSkpdId: subSkpdId || undefined, withZeroData: true },
		{ enabled: showReport && !!rkaSkpdId }
	);

	useSyncReportSettings(blSkpdData);

	const printTitle = useMemo(() => {
		const suffix = 'RKA Belanja';
		const kodeSkpd = blSkpdData?.rkaSkpd?.kodeSkpd || '';
		const singkatan = getInitials(blSkpdData?.rkaSkpd?.namaSkpd);
		return createFilename([singkatan, suffix, kodeSkpd], { maxLength: 150, truncateSuffix: '_' });
	}, [blSkpdData]);

	const handlePrint = () => {
		const originalTitle = document.title;
		document.title = printTitle;
		window.print();
		document.title = originalTitle;
	};

	const canPrint = showReport && !isBlSkpdFetching && !!blSkpdData?.belanjaList?.length;
	const isTampilkanDisabled = !rkaSkpdId || isBlSkpdFetching;

	return (
		<LaporanTemplate
			canPrint={canPrint}
			errorMessage={blSkpdError?.message}
			hasData={!!blSkpdData}
			isFetching={isBlSkpdFetching}
			isPreviewDisabled={isTampilkanDisabled}
			onPreview={() => setShowReport(true)}
			onPrint={handlePrint}
			showReport={showReport}
		>
			{blSkpdData && (
				<BlSkpdView data={blSkpdData} isJadwalPerubahan={blSkpdData.rkaJadwal?.isPerubahan === 1} />
			)}
		</LaporanTemplate>
	);
};
