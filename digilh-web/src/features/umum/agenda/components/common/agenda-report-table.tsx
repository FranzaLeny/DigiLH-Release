import type { LabPengujianRow } from '@/features/layanan/lab-pengujian/types';
import type { PerjalananDinasRegisterEntry } from '@/features/umum/perjalanan-dinas/types';
import { AGENDA_TAB_ITEMS } from '../../constants';
import type { SuratKeluarAgendaItem, SuratMasukAgendaItem } from '../../types';
import { AgendaLhuTable } from './agenda-lhu-table';
import { AgendaPerjalananDinasTable } from './agenda-perjalanan-dinas-table';
import { AgendaSuratMasukTable } from './agenda-surat-masuk-table';
import { AgendaSuratTable } from './agenda-surat-table';

type AgendaReportTableProps =
	| {
			kategori: 'SURAT-KELUAR' | 'SURAT-KEPUTUSAN';
			items: SuratKeluarAgendaItem[];
			namaSkpd?: string;
			tahun: number;
	  }
	| { kategori: 'SURAT-MASUK'; items: SuratMasukAgendaItem[]; namaSkpd?: string; tahun: number }
	| {
			kategori: 'PERJALANAN-DINAS';
			items: PerjalananDinasRegisterEntry[];
			namaSkpd?: string;
			tahun: number;
	  }
	| { kategori: 'LHU'; items: LabPengujianRow[]; namaSkpd?: string; tahun: number };

export const AgendaReportTable = (props: AgendaReportTableProps) => {
	const { kategori, namaSkpd, tahun } = props;
	const tabMeta = AGENDA_TAB_ITEMS.find((t) => t.value === kategori);
	const title = tabMeta?.title || 'Agenda Surat';

	if (kategori === 'PERJALANAN-DINAS') {
		return (
			<AgendaPerjalananDinasTable
				items={props.items}
				namaSkpd={namaSkpd}
				tahun={tahun}
				title={title}
			/>
		);
	}

	if (kategori === 'LHU') {
		return <AgendaLhuTable items={props.items} namaSkpd={namaSkpd} tahun={tahun} title={title} />;
	}

	if (kategori === 'SURAT-MASUK') {
		return (
			<AgendaSuratMasukTable items={props.items} namaSkpd={namaSkpd} tahun={tahun} title={title} />
		);
	}

	return (
		<AgendaSuratTable
			items={props.items}
			kategori={kategori}
			namaSkpd={namaSkpd}
			tahun={tahun}
			title={title}
		/>
	);
};
