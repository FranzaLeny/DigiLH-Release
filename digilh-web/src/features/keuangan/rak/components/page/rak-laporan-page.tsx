'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

import { SelectRkaJadwal } from '@/features/perencanaan/rka-jadwal/components/common/field-rka-jadwal';
import { SelectSkpd } from '@/features/umum/skpd/components/common/field-skpd';
import { TahunSearchParam } from '@/shared/components/field/tahun';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/shadcn/tabs';
import { RakBlSkpdTab } from '../common/bl-skpd';
import { RakBlSubGiatTab } from '../common/bl-sub-giat';
import { DownloadExcelButton } from '../common/download-excel-button';
import { RakPendapatanTab } from '../common/rak-pendapatan';
import { RakSkpdTab } from '../common/rak-skpd';

export const RakLaporanPage = () => {
	const router = useRouter();
	const searchParams = useSearchParams();
	const pathName = usePathname();

	const tahunString = searchParams?.get('tahun');
	const jadwalId = searchParams?.get('jadwalId') ?? undefined;
	const skpdId = searchParams?.get('skpdId') ?? undefined;
	const rawTab = searchParams?.get('tab') || 'rak-bl-sub-giat';
	const activeTab = rawTab === 'bl-sub-giat' ? 'rak-bl-sub-giat' : rawTab;

	const [tahun, setTahun] = useState(new Date().getFullYear());

	useEffect(() => {
		if (tahunString && !Number.isNaN(Number(tahunString))) {
			setTahun(Number(tahunString));
		}
	}, [tahunString]);

	const handleTabChange = (val: string) => {
		const params = new URLSearchParams(searchParams ?? '');
		params.set('tab', val);
		router.replace(`${pathName}?${params.toString()}`);
	};

	const handleJadwalChange = (val: string | null) => {
		const params = new URLSearchParams(searchParams ?? '');
		params.delete('rkaSubGiatId');
		if (val) {
			params.set('jadwalId', val);
		} else {
			params.delete('jadwalId');
		}
		params.set('tab', activeTab);
		router.replace(`${pathName}?${params.toString()}`);
	};

	const handleSkpdChange = (val: string | null) => {
		const params = new URLSearchParams(searchParams ?? '');
		params.delete('rkaSubGiatId');
		if (val) {
			params.set('skpdId', val);
		} else {
			params.delete('skpdId');
		}
		params.set('tab', activeTab);
		router.replace(`${pathName}?${params.toString()}`);
	};

	return (
		<>
			{/* Shared Top Filter Bar dengan Tombol Export Excel */}
			<section className='sticky left-0 print:hidden'>
				<div className='card text-card-foreground flex flex-wrap items-center gap-3 px-4'>
					<TahunSearchParam defaultValue={tahun} showValue />
					<SelectRkaJadwal
						className='min-w-48 flex-1'
						disabled={!tahun}
						onChange={handleJadwalChange}
						params={{ tahun, isPeta: 1 }}
						value={jadwalId ?? null}
					/>
					<SelectSkpd
						className='min-w-48 flex-1'
						disabled={!jadwalId}
						onChange={handleSkpdChange}
						params={{ usedBy: 'rak' }}
						value={skpdId ?? null}
					/>
					<div className='ml-auto'>
						<DownloadExcelButton jadwalId={jadwalId} skpdId={skpdId} tahun={tahun} />
					</div>
				</div>
			</section>

			{/* Navigation Tabs */}
			<Tabs className='contents' onValueChange={handleTabChange} value={activeTab}>
				<div className='sticky top-14 left-0 flex w-full justify-center'>
					<TabsList className='flex h-fit! w-fit max-w-full flex-wrap bg-transparent shadow *:backdrop-blur print:hidden'>
						<TabsTrigger value='rak-pendapatan'>Pendapatan</TabsTrigger>
						<TabsTrigger value='rak-bl-sub-giat'>Belanja Sub Kegiatan</TabsTrigger>
						<TabsTrigger value='rak-bl-skpd'>Blanja SKPD</TabsTrigger>
						<TabsTrigger value='rak-skpd'>RAK SKPD</TabsTrigger>
					</TabsList>
				</div>
				<TabsContent className='contents min-w-full' value='rak-bl-sub-giat'>
					<RakBlSubGiatTab />
				</TabsContent>

				<TabsContent className='contents min-w-full' value='rak-pendapatan'>
					<RakPendapatanTab />
				</TabsContent>
				<TabsContent className='contents min-w-full' value='rak-bl-skpd'>
					<RakBlSkpdTab />
				</TabsContent>
				<TabsContent className='contents min-w-full' value='rak-skpd'>
					<RakSkpdTab />
				</TabsContent>
			</Tabs>
		</>
	);
};
