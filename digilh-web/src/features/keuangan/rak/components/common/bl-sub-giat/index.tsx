'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

import { LaporanTemplate } from '@/features/perencanaan/rka-laporan/components/common/laporan-template';
import { SelectRkaSubGiat } from '@/features/perencanaan/rka-sub-kegiatan/components/common/field-rka-sub-giat';
import { useLaporanRak } from '../../../hooks';
import type { LaporanRakGroup } from '../../../schema';
import { BlSubGiatItem } from './bl-sub-giat-item';

export const RakBlSubGiatTab = () => {
	const router = useRouter();
	const searchParams = useSearchParams();
	const pathName = usePathname();

	const tahunString = searchParams?.get('tahun');
	const jadwalId = searchParams?.get('jadwalId') ?? undefined;
	const skpdId = searchParams?.get('skpdId') ?? undefined;
	const rkaSubGiatId = searchParams?.get('rkaSubGiatId') ?? undefined;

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

	// Jika rkaSubGiatId tidak dipilih -> tampilkan semua sub kegiatan
	// Jika rkaSubGiatId dipilih -> cukup tampilkan 1 sub kegiatan tersebut
	const filteredGroups: LaporanRakGroup[] = useMemo(() => {
		if (!data?.items) return [];
		if (!rkaSubGiatId) return data.items;
		return data.items.filter(
			(g) => g.subGiatId === rkaSubGiatId || g.laporan.some((item) => item.subGiatId === rkaSubGiatId)
		);
	}, [data?.items, rkaSubGiatId]);

	const handleRkaSubGiatChange = (val: string | null) => {
		const params = new URLSearchParams(searchParams ?? '');
		if (val) {
			params.set('rkaSubGiatId', val);
		} else {
			params.delete('rkaSubGiatId');
		}
		router.replace(`${pathName}?${params.toString()}`);
	};

	const handlePrint = () => {
		window.print();
	};

	const canPrint = showReport && !isFetching && filteredGroups.length > 0;
	const isTampilkanDisabled = !jadwalId || !skpdId || isFetching;

	const toolbar = (
		<SelectRkaSubGiat
			className='min-w-full flex-1 md:min-w-md'
			disabled={!skpdId}
			onChange={handleRkaSubGiatChange}
			params={{ skpdId, tahun, jadwalId }}
			placeholder='Semua Sub Kegiatan'
			showClear
			value={rkaSubGiatId ?? null}
		/>
	);

	return (
		<LaporanTemplate
			canPrint={canPrint}
			errorMessage={error?.message}
			hasData={filteredGroups.length > 0}
			isFetching={isFetching}
			isLandscape
			isPreviewDisabled={isTampilkanDisabled}
			loadingText='Memuat data Laporan RAK Belanja Sub Kegiatan...'
			onPreview={() => setShowReport(true)}
			onPrint={handlePrint}
			showReport={showReport}
			tollbar={toolbar}
		>
			<div className='not-print:space-y-4'>
				{filteredGroups.map((group, index) => (
					<BlSubGiatItem
						group={group}
						key={group.subGiatId || `rak-bl-sub-giat-${index}`}
						tahun={tahun}
					/>
				))}
			</div>
		</LaporanTemplate>
	);
};
