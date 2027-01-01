'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

import { createFilename, getInitials } from '@/shared/utils/text';
import { useGetLaporanBlSkpd, useSyncReportSettings, useTapdPrompt } from '../../hooks';
import { BlSkpdView } from '../common/bl-skpd-view';
import { LaporanTemplate } from '../common/laporan-template';
import { TapdDefaultDialog } from '../common/tapd-default-dialog';

export const BlSkpdPage = () => {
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
		isFetching: isBlSkpdFetching,
		hasData: !!blSkpdData,
		anggotaTapd: blSkpdData?.anggotaTapd,
		rkaSkpdId: rkaSkpdId || blSkpdData?.rkaSkpd?.id
	});

	const viewData = useMemo(() => {
		if (!blSkpdData) return;
		return { ...blSkpdData, anggotaTapd: resolvedTapd };
	}, [blSkpdData, resolvedTapd]);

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
		<>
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
				{viewData && (
					<BlSkpdView data={viewData} isJadwalPerubahan={viewData.rkaJadwal?.isPerubahan === 1} />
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
