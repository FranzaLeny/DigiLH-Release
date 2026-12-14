'use client';

import { useMemo } from 'react';

import type { KopSurat } from '@/features/umum/kop-surat/types';
import { ITEMS_JENIS_PEGAWAI } from '@/features/umum/pegawai/constants';
import type { JenisPegawai } from '@/features/umum/pegawai/types';
import { useReportSettingsContext } from '@/features/umum/presensi/providers/report-settings-provider';
import type { PresensiReportBulanan } from '../../../types';
import { ReportBulananGrid } from './report-bulanan-grid';
import { ReportBulananHeader } from './report-bulanan-header';
import { ReportBulananLegendTable } from './report-bulanan-legend-table';
import { ReportBulananSignatures } from './report-bulanan-signatures';

type ReportBulananTableProps = {
	data: PresensiReportBulanan;
	kopSurat?: KopSurat;
	periode: string;
	activeTab: JenisPegawai;
};

export const ReportBulananTable = ({
	data,
	kopSurat,
	periode,
	activeTab
}: ReportBulananTableProps) => {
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

	if (!filteredPegawai.length) {
		return (
			<div className='card text-center'>
				Tidak ada data pegawai <span className='font-bold'>{jenis}</span> pada {periode}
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

			<ReportBulananHeader jenis={jenis} kopSurat={kopSurat} periode={periode} />

			<ReportBulananGrid filteredPegawai={filteredPegawai} pengaturan={data?.pengaturan} />

			<ReportBulananLegendTable data={data} />

			<ReportBulananSignatures settings={settings} />
		</div>
	);
};
