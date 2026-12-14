'use client';

import { useMemo } from 'react';

import type { KopSurat } from '@/features/umum/kop-surat/types';
import { ITEMS_JENIS_PEGAWAI } from '@/features/umum/pegawai/constants';
import type { JenisPegawai } from '@/features/umum/pegawai/types';
import { useReportSettingsContext } from '@/features/umum/presensi/providers/report-settings-provider';
import type { PresensiReportHarian } from '../../../types';
import { ReportHarianGrid } from './report-harian-grid';
import { ReportHarianHeader } from './report-harian-header';
import { ReportHarianSignatures } from './report-harian-signatures';

type ReportHarianTableProps = {
	data: PresensiReportHarian;
	kopSurat?: KopSurat;
	tanggalStr: string;
	activeTab: JenisPegawai;
};

export const ReportHarianTable = ({
	data,
	tanggalStr,
	activeTab,
	kopSurat
}: ReportHarianTableProps) => {
	const { settings } = useReportSettingsContext();

	const { filteredPegawai, jenis } = useMemo(() => {
		const jenisPegawai = ITEMS_JENIS_PEGAWAI.find((j) => j.value === activeTab) || {
			label: 'NON ASN',
			value: 'NON_ASN'
		};
		return {
			filteredPegawai:
				data?.presensiPegawai?.filter((p) => p.jenisPegawai === jenisPegawai.value) || [],
			jenis: jenisPegawai.label
		};
	}, [data?.presensiPegawai, activeTab]);

	const tableStyle = {
		fontFamily: settings.fontFamily,
		fontSize: `${settings.fontSize}pt`,
		lineHeight: settings.lineHeight
	};

	const cellStyle = {
		paddingTop: `${settings.paddingVertical}px`,
		paddingBottom: `${settings.paddingVertical}px`,
		paddingLeft: `${settings.paddingHorizontal}px`,
		paddingRight: `${settings.paddingHorizontal}px`
	};
	if (!filteredPegawai.length) {
		return (
			<div className='card text-center'>
				Tidak ada data pegawai <span className='font-bold'>{jenis}</span> pada tanggal {tanggalStr}
			</div>
		);
	}
	return (
		<div className='print-container card' style={tableStyle}>
			<style>{`
				@media print {
					@page {
						margin: ${settings.marginTop}mm ${settings.marginRight}mm ${settings.marginBottom}mm ${settings.marginLeft}mm;
					}
				}
			`}</style>

			<ReportHarianHeader
				jenis={jenis}
				kopSurat={kopSurat}
				namaSkpd={data?.skpd?.nama}
				pengaturan={data?.pengaturan}
				tanggal={data?.tanggal}
				tanggalStr={tanggalStr}
			/>

			{filteredPegawai.length > 0 ? (
				<ReportHarianGrid
					cellStyle={cellStyle}
					filteredPegawai={filteredPegawai}
					showPangkat={activeTab !== 'NON_ASN'}
				/>
			) : (
				<div className='mx-auto p-6 text-center'>Tidak ada data untuk tanggal {tanggalStr}</div>
			)}

			<ReportHarianSignatures settings={settings} />
		</div>
	);
};
