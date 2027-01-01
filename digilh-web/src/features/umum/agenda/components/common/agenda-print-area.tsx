import { FilterIcon } from 'lucide-react';

import type { LabPengujianRow } from '@/features/layanan/lab-pengujian/types';
import type { PerjalananDinasRegisterEntry } from '@/features/umum/perjalanan-dinas/types';
import type { AgendaTabKategori, SuratKeluarAgendaItem, SuratMasukAgendaItem } from '../../types';
import { AgendaReportTable } from './agenda-report-table';

type AgendaPrintAreaProps = {
	activeTab: AgendaTabKategori;
	activeTabTitle: string;
	hasAppliedForActiveTab: boolean;
	namaSkpd?: string;
	tahun: number;
	suratItems: SuratKeluarAgendaItem[];
	suratMasukItems: SuratMasukAgendaItem[];
	perjadinItems: PerjalananDinasRegisterEntry[];
	lhuItems: LabPengujianRow[];
};

export const AgendaPrintArea = ({
	activeTab,
	activeTabTitle,
	hasAppliedForActiveTab,
	namaSkpd,
	tahun,
	suratItems,
	suratMasukItems,
	perjadinItems,
	lhuItems
}: AgendaPrintAreaProps) => {
	return (
		<section className='overflow-auto'>
			<div className='print-container print-content-color bg-card [&_tr>*]:border-print size-fit not-print:rounded-md not-print:[&_tr>*:first-child]:border-s-0 not-print:[&_tr>*:last-child]:border-e-0'>
				<style>{`
						@media print {
							@page {
								size: landscape;
								margin: 1cm 1cm;
							}
							body {
								background: white !important;
								color: black !important;
								font-family: Arial, sans-serif !important;
							}
							.print-header {
								margin-bottom: 1.5rem !important;
								text-align: center !important;
							}
							.print-table {
								width: 100% !important;
								border-collapse: collapse !important;
								table-layout: fixed !important;
							}
							.print-table th, .print-table td {
								border: 1px solid #000000 !important;
								padding: 5px 5px;
								font-size: 9pt !important;
								line-height: 1.15 !important;
								color: black !important;
								word-break: break-word !important;
								vertical-align: top;
							}
							.print-table th {
								background-color: #f3f4f6 !important;
								font-weight: bold !important;
								text-align: center !important;
								-webkit-print-color-adjust: exact;
								print-color-adjust: exact;
								vertical-align: middle;
							}
						}
					`}</style>

				{hasAppliedForActiveTab ? (
					activeTab === 'PERJALANAN-DINAS' ? (
						<AgendaReportTable
							items={perjadinItems}
							kategori='PERJALANAN-DINAS'
							namaSkpd={namaSkpd}
							tahun={tahun}
						/>
					) : activeTab === 'LHU' ? (
						<AgendaReportTable items={lhuItems} kategori='LHU' tahun={tahun} />
					) : activeTab === 'SURAT-MASUK' ? (
						<AgendaReportTable
							items={suratMasukItems}
							kategori='SURAT-MASUK'
							namaSkpd={namaSkpd}
							tahun={tahun}
						/>
					) : (
						<AgendaReportTable
							items={suratItems}
							kategori={activeTab}
							namaSkpd={namaSkpd}
							tahun={tahun}
						/>
					)
				) : (
					<div className='flex flex-col items-center justify-center px-4 py-16 text-center'>
						<FilterIcon className='text-muted-foreground/30 mb-4 size-12 animate-pulse' />
						<h3 className='text-muted-foreground mb-1 text-base font-bold'>Filter Belum Diterapkan</h3>
						<p className='text-muted-foreground max-w-sm'>
							Silakan tentukan filter di atas, lalu klik tombol <strong>Tampilkan</strong> untuk memuat{' '}
							{activeTabTitle}.
						</p>
					</div>
				)}
			</div>
		</section>
	);
};
