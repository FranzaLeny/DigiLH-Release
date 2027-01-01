'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

import { createFilename, getInitials } from '@/shared/utils/text';
import { useGetLaporanPendapatanSkpd, useSyncReportSettings, useTapdPrompt } from '../../hooks';
import { LaporanTemplate } from '../common/laporan-template';
import { PendapatanSkpdView } from '../common/pendapatan-skpd-view';
import { TapdDefaultDialog } from '../common/tapd-default-dialog';

export const PendapatanSkpdPage = () => {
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
		isFetching: isPendapatanFetching,
		hasData: !!pendapatanData,
		anggotaTapd: pendapatanData?.anggotaTapd,
		rkaSkpdId: rkaSkpdId || pendapatanData?.rkaSkpd?.id
	});

	const viewData = useMemo(() => {
		if (!pendapatanData) return;
		return { ...pendapatanData, anggotaTapd: resolvedTapd };
	}, [pendapatanData, resolvedTapd]);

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
		<>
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
				{viewData && (
					<PendapatanSkpdView
						data={viewData}
						isJadwalPerubahan={viewData.rkaJadwal?.isPerubahan === 1}
					/>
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
