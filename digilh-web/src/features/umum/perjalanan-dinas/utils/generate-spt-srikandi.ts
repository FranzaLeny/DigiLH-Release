import { formatPangkat } from '@/shared/utils/format';
import { formatNip } from '@/shared/utils/nip';
import { toSlug } from '@/shared/utils/text';
import type { PerjalananDinas } from '../types';

type SptSrikandiPoin = { label: string; colon: string; no: string; teks: string };

type SptSrikandiPelaksana = {
	label: string;
	colon: string;
	no: string;
	nama: string;
	pangkat_gol: string;
	nip: string;
	jabatan: string;
};

export type SptSrikandiData = {
	dasar: SptSrikandiPoin[];
	pelaksana: SptSrikandiPelaksana[];
	untuk: SptSrikandiPoin[];
	tempat_ttd: string;
};

const mapPoinList = (items: string[], label: string): SptSrikandiPoin[] => {
	return items.map((item, index) => {
		const trimmed = item.trim().replace(/[;.]$/, '');
		const suffix = index === items.length - 1 ? '.' : ';';
		return {
			label: index === 0 ? label : '',
			colon: index === 0 ? ':' : '',
			no: `${index + 1}.`,
			teks: `${trimmed}${suffix}`
		};
	});
};

export const mapPerjalananDinasToSptSrikandi = (data: PerjalananDinas): SptSrikandiData => {
	const pelaksanaSorted = [...(data.pelaksana ?? [])].sort(
		(a, b) => (a.nomorUrut ?? 0) - (b.nomorUrut ?? 0)
	);
	const showNumber = pelaksanaSorted.length > 1;

	const pelaksana: SptSrikandiPelaksana[] = pelaksanaSorted.map((p, index) => ({
		label: index === 0 ? 'Kepada' : '',
		colon: index === 0 ? ':' : '',
		no: showNumber ? `${index + 1}.` : '',
		nama: p.nama || '-',
		pangkat_gol: formatPangkat(p.pangkatGolongan) || p.pangkatGol || '-',
		nip: formatNip(p.nip) || '-',
		jabatan: p.jabatan || '-'
	}));

	return {
		dasar: mapPoinList(
			(data.dasar ?? []).map((d) => d.dasar),
			'Dasar'
		),
		pelaksana,
		untuk: mapPoinList(
			(data.tujuan ?? []).map((t) => t.tujuan),
			'Untuk'
		),
		tempat_ttd: data.tempatTtd || 'Lewoleba'
	};
};

export const generateSptSrikandi = async (data: PerjalananDinas): Promise<void> => {
	const [{ default: PizZip }, { default: Docxtemplater }, { saveAs }] = await Promise.all([
		import('pizzip'),
		import('docxtemplater'),
		import('file-saver')
	]);

	const response = await fetch('/template/spt-srikandi.docx');
	if (!response.ok) throw new Error('Gagal mengunduh template ST SRIKANDI');

	const arrayBuffer = await response.arrayBuffer();
	const zip = new PizZip(arrayBuffer);
	const doc = new Docxtemplater(zip, {
		delimiters: { start: '{{', end: '}}' },
		linebreaks: true,
		paragraphLoop: true
	});

	const templateData = mapPerjalananDinasToSptSrikandi(data);
	doc.render(templateData);

	const blob = doc
		.getZip()
		.generate({
			type: 'blob',
			mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
		});

	const pelaksanaUtama = toSlug(templateData.pelaksana.at(0)?.nama || 'spt');
	const fileName = `ST-SRIKANDI-${pelaksanaUtama}-${data.tanggalBerangkat}.docx`;
	saveAs(blob, fileName);
};
