'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

import { createFilename, getInitials } from '@/shared/utils/text';
import { useGetLaporanRingkasanSkpd, useSyncReportSettings, useTapdPrompt } from '../../hooks';
import { LaporanTemplate } from '../common/laporan-template';
import { RingkasanSkpdView } from '../common/ringkasan-skpd-view';
import { TapdDefaultDialog } from '../common/tapd-default-dialog';

export const RingkasanSkpdPage = () => {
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

	const {
		isDialogOpen,
		canListTapd,
		canMapTapd,
		isApplying,
		resolvedTapd,
		handleUseDefault,
		handleHideTapd,
		handleUseTemporary,
		handleMapTapd
	} = useTapdPrompt({
		showReport,
		isFetching: isRingkasanFetching,
		hasData: !!ringkasanData,
		anggotaTapd: ringkasanData?.anggotaTapd,
		rkaSkpdId: rkaSkpdId || ringkasanData?.rkaSkpd?.id
	});

	const viewData = useMemo(() => {
		if (!ringkasanData) return;
		return { ...ringkasanData, anggotaTapd: resolvedTapd };
	}, [ringkasanData, resolvedTapd]);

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
		<>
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
				{viewData && (
					<RingkasanSkpdView data={viewData} isJadwalPerubahan={viewData.rkaJadwal?.isPerubahan === 1} />
				)}
			</LaporanTemplate>
			<TapdDefaultDialog
				canListTapd={canListTapd}
				canMapTapd={canMapTapd}
				isApplying={isApplying}
				onDecline={handleHideTapd}
				onMapTapd={handleMapTapd}
				onUseDefault={handleUseDefault}
				onUseTemporary={handleUseTemporary}
				open={isDialogOpen}
			/>
		</>
	);
};
