'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useMemo } from 'react';

import { SelectRkaJadwal } from '@/features/perencanaan/rka-jadwal/components/common/field-rka-jadwal';
import { SelectRkaSkpd } from '@/features/perencanaan/rka-skpd/components/common/field-rka-skpd';
import { TahunSearchParam } from '@/shared/components/field/tahun';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/shadcn/tabs';
import { DownloadExcelButton } from '../common/download-excel-button';
import { SettingsSheet } from '../common/settings-sheet';
import { BlSkpd } from './bl-skpd';
import { BlSubGiat } from './bl-sub-giat';
import { PendapatanSkpd } from './pendapatan-skpd';
import { RingkasanSkpd } from './ringkasan-skpd';

export const LaporanRkaPage = () => {
	const router = useRouter();
	const searchParams = useSearchParams();
	const pathName = usePathname();
	const tahunString = searchParams?.get('tahun');

	const activeTab = searchParams?.get('tab') || 'bl-sub-giat';
	const jadwalId = searchParams?.get('jadwalId');
	const rkaSkpdId = searchParams?.get('rkaSkpdId');

	const currentYear = useMemo(() => new Date().getFullYear(), []);
	const tahun = useMemo(() => {
		if (tahunString && !Number.isNaN(Number(tahunString))) {
			return Number(tahunString);
		}
		return currentYear;
	}, [tahunString, currentYear]);

	const handleTabChange = (val: string) => {
		const params = new URLSearchParams(searchParams);
		params.set('tab', val);
		router.replace(`${pathName}?${params.toString()}`);
	};

	const handleJadwalChange = (val: string | null) => {
		const params = new URLSearchParams(searchParams);
		params.delete('rkaSkpdId');
		params.delete('rkaSubGiatId');
		params.delete('subSkpdId');
		if (val) {
			params.set('jadwalId', val);
		} else {
			params.delete('jadwalId');
		}
		params.set('tab', activeTab);
		router.replace(`${pathName}?${params.toString()}`);
	};

	const handleRkaSkpdChange = (val: string | null) => {
		const params = new URLSearchParams(searchParams);
		params.delete('rkaSubGiatId');
		params.delete('subSkpdId');
		if (val) {
			params.set('rkaSkpdId', val);
		} else {
			params.delete('rkaSkpdId');
		}
		params.set('tab', activeTab);
		router.replace(`${pathName}?${params.toString()}`);
	};

	return (
		<>
			<section className='sticky left-0 mb-2 print:hidden'>
				<div className='card flex flex-wrap items-center gap-4'>
					<TahunSearchParam
						clearParams={['jadwalId', 'rkaSkpdId', 'rkaSubGiatId', 'subSkpdId']}
						defaultValue={currentYear}
						showValue
					/>
					<SelectRkaJadwal
						className='min-w-2xs flex-1'
						disabled={!tahun}
						onChange={handleJadwalChange}
						params={{ tahun }}
						value={jadwalId}
					/>
					<SelectRkaSkpd
						// className='min-w-2xs flex-1'
						disabled={!jadwalId}
						onChange={handleRkaSkpdChange}
						params={{ jadwalId, tahun }}
						value={rkaSkpdId}
					/>
					<div className='ml-auto'>
						<DownloadExcelButton jadwalId={jadwalId} rkaSkpdId={rkaSkpdId} />
					</div>
				</div>
			</section>

			<Tabs
				className='contents'
				onValueChange={handleTabChange}
				render={<section />}
				value={activeTab}
			>
				<TabsList className='sticky top-13 left-1/2 -translate-x-1/2 not-md:flex not-md:h-fit! not-md:w-full not-md:flex-row not-md:flex-wrap not-md:*:h-fit! md:mx-auto print:hidden'>
					<TabsTrigger value='bl-sub-giat'>Belanja Sub Kegiatan</TabsTrigger>
					<TabsTrigger value='pendapatan-skpd'>Pendapatan SKPD</TabsTrigger>
					<TabsTrigger value='bl-skpd'>Rekap Belanja SKPD</TabsTrigger>
					<TabsTrigger value='ringkasan-skpd'>Ringkasan SKPD</TabsTrigger>
				</TabsList>

				<TabsContent className='contents' value='bl-sub-giat'>
					<BlSubGiat />
				</TabsContent>
				<TabsContent className='contents' value='pendapatan-skpd'>
					<PendapatanSkpd />
				</TabsContent>
				<TabsContent className='contents' value='bl-skpd'>
					<BlSkpd />
				</TabsContent>
				<TabsContent className='contents' value='ringkasan-skpd'>
					<RingkasanSkpd />
				</TabsContent>
			</Tabs>

			<SettingsSheet />
		</>
	);
};
