'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

import { SelectRkaSubGiat } from '@/features/perencanaan/rka-sub-kegiatan/components/common/field-rka-sub-giat';
import { Checkbox } from '@/shared/components/ui/shadcn/checkbox';
import { Label } from '@/shared/components/ui/shadcn/label';
import { createFilename, getInitials } from '@/shared/utils/text';
import { useGetLaporanBlSubGiat, useSyncReportSettings, useTapdPrompt } from '../../hooks';
import { BlSubGiatView } from '../common/bl-sub-giat-view';
import { LaporanTemplate } from '../common/laporan-template';
import { TapdDefaultDialog } from '../common/tapd-default-dialog';

export const BlSubGiatPage = () => {
	const router = useRouter();
	const pathName = usePathname();
	const searchParams = useSearchParams();

	const [showReport, setShowReport] = useState(false);
	const [showZero, setShowZero] = useState(false);
	const rkaSubGiatId = searchParams?.get('rkaSubGiatId');
	const jadwalId = searchParams?.get('jadwalId');
	const rkaSkpdId = searchParams?.get('rkaSkpdId');
	const tahunString = searchParams?.get('tahun');

	const currentYear = useMemo(() => new Date().getFullYear(), []);
	const tahun = useMemo(() => {
		if (tahunString && !Number.isNaN(Number(tahunString))) {
			return Number(tahunString);
		}
		return currentYear;
	}, [tahunString, currentYear]);

	// biome-ignore lint/correctness/useExhaustiveDependencies: Reset report view when props change
	useEffect(() => {
		setShowReport(false);
	}, [tahun, jadwalId, rkaSkpdId]);

	const handleRkaSubGiatChange = (val: string | null) => {
		setShowReport(false);
		const params = new URLSearchParams(searchParams);
		params.delete('rkaSubGiatId');
		if (val) {
			params.set('rkaSubGiatId', val);
		}
		router.replace(`${pathName}?${params.toString()}`);
	};

	const blSubGiatParams = useMemo(() => {
		if (!showReport) return {};
		if (rkaSubGiatId) return { rkaSubGiatId: rkaSubGiatId || undefined };
		if (rkaSkpdId) return { rkaSkpdId: rkaSkpdId || undefined };
		return {};
	}, [showReport, rkaSkpdId, rkaSubGiatId]);

	const {
		data: blSubGiatData,
		isFetching: isBlSubGiatFetching,
		error: blSubGiatError
	} = useGetLaporanBlSubGiat(blSubGiatParams, {
		enabled: showReport && !!(rkaSubGiatId || rkaSkpdId)
	});

	const blSubGiatFilteredData = useMemo(() => {
		if (!blSubGiatData) return;
		const { subKegiatanList, ...rest } = blSubGiatData;
		const items =
			subKegiatanList?.filter((item) =>
				showZero ? item.rincian?.length > 1 : item.rincian.length >= 9
			) || [];
		if (rkaSubGiatId) {
			const filtered = items.filter((item) => rkaSubGiatId === item.id);
			return { subKegiatanList: filtered, ...rest };
		}
		return { subKegiatanList: items, ...rest };
	}, [blSubGiatData, rkaSubGiatId, showZero]);

	useSyncReportSettings(blSubGiatFilteredData);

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
		isFetching: isBlSubGiatFetching,
		hasData: !!blSubGiatFilteredData,
		anggotaTapd: blSubGiatFilteredData?.anggotaTapd,
		rkaSkpdId: rkaSkpdId || blSubGiatFilteredData?.rkaSkpd?.id
	});

	const viewData = useMemo(() => {
		if (!blSubGiatFilteredData) return;
		return { ...blSubGiatFilteredData, anggotaTapd: resolvedTapd };
	}, [blSubGiatFilteredData, resolvedTapd]);

	const printTitle = useMemo(() => {
		const suffix = 'RKA Sub Belanja';
		const isRkaSubGiat = blSubGiatFilteredData?.subKegiatanList?.length === 1;
		const firstSubGiat = blSubGiatFilteredData?.subKegiatanList?.[0];
		const kodeSkpd = blSubGiatFilteredData?.rkaSkpd?.kodeSkpd || '';
		let singkatan = getInitials(blSubGiatFilteredData?.rkaSkpd?.namaSkpd);
		let title = createFilename([singkatan, suffix, kodeSkpd], {
			maxLength: 150,
			truncateSuffix: '_'
		});
		if (isRkaSubGiat) {
			const kodeSubSkpd = firstSubGiat?.kodeSubSkpd || '';
			if (kodeSubSkpd !== kodeSkpd) {
				singkatan = getInitials(firstSubGiat?.namaSubSkpd);
			}
			title = createFilename(
				[singkatan, suffix, firstSubGiat?.kodeSubGiat, firstSubGiat?.namaSubGiat],
				{ maxLength: 150, truncateSuffix: '_' }
			);
		}
		return title;
	}, [blSubGiatFilteredData]);

	const handlePrint = () => {
		const originalTitle = document.title;
		document.title = printTitle;
		window.print();
		document.title = originalTitle;
	};

	const canPrint =
		showReport && !isBlSubGiatFetching && !!blSubGiatFilteredData?.subKegiatanList?.length;
	const isTampilkanDisabled = (!rkaSkpdId && !rkaSubGiatId) || isBlSubGiatFetching;
	const tollbar = (
		<>
			<Label>
				<Checkbox checked={showZero} onCheckedChange={setShowZero} />
				Lihat Semua
			</Label>
			<SelectRkaSubGiat
				className='max-w-md flex-1'
				disabled={!rkaSkpdId}
				onChange={handleRkaSubGiatChange}
				params={{ rkaSkpdId, tahun, jadwalId }}
				value={rkaSubGiatId}
			/>
		</>
	);
	return (
		<>
			<LaporanTemplate
				canPrint={canPrint}
				errorMessage={blSubGiatError?.message}
				hasData={!!blSubGiatFilteredData}
				isFetching={isBlSubGiatFetching}
				isPreviewDisabled={isTampilkanDisabled}
				onPreview={() => setShowReport(true)}
				onPrint={handlePrint}
				showReport={showReport}
				tollbar={tollbar}
			>
				{viewData && (
					<BlSubGiatView data={viewData} isJadwalPerubahan={viewData.rkaJadwal?.isPerubahan === 1} />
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
