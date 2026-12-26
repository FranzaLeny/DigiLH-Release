import { INITIAL_DEFAULT_VALUES as DEFAULT_KOP_SURAT } from '@/features/umum/kop-surat/constants';
import type { KopSurat } from '@/features/umum/kop-surat/types';
import { formatPangkat } from '@/shared/utils/format';
import { formatNip } from '@/shared/utils/nip';
import { toSlug } from '@/shared/utils/text';
import type { PerjalananDinas } from '../types';

export type SptSrikandiJenisKop = 'bupati' | 'dinas';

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
	kop_1: string;
	kop_2: string;
	kop_n: string[];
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

const resolveKopDinasValues = (data: PerjalananDinas, defaultKopSurat?: KopSurat | null) => {
	const selectedKop = data.kopSurat?.jenis === 1 ? data.kopSurat : null;
	const fallbackKop = defaultKopSurat?.jenis === 1 ? defaultKopSurat : null;
	const sourceKop = selectedKop || fallbackKop;

	const kop_1 = sourceKop?.topBaris1?.trim() || DEFAULT_KOP_SURAT.topBaris1;
	const kop_2 =
		sourceKop?.topBaris2?.trim() ||
		data.skpd?.nama?.trim().toUpperCase() ||
		DEFAULT_KOP_SURAT.topBaris2;
	const kopLines = sourceKop
		? [sourceKop.topBaris3, sourceKop.topBaris4, sourceKop.topBaris5, sourceKop.topBaris6].filter(
				(line): line is string => Boolean(line?.trim())
			)
		: [DEFAULT_KOP_SURAT.topBaris3, DEFAULT_KOP_SURAT.topBaris4, DEFAULT_KOP_SURAT.topBaris5];

	return { kop_1, kop_2, kop_n: kopLines };
};

export const resolveSptSrikandiJenisKop = (
	data: PerjalananDinas,
	defaultKopSurat?: KopSurat | null
): SptSrikandiJenisKop => {
	const effectiveKop = data.kopSurat || defaultKopSurat;
	return effectiveKop?.jenis === 2 ? 'bupati' : 'dinas';
};

export const mapPerjalananDinasToSptSrikandi = (
	data: PerjalananDinas,
	defaultKopSurat?: KopSurat | null
): SptSrikandiData => {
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

	const kop = resolveKopDinasValues(data, defaultKopSurat);

	return {
		...kop,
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

export const generateSptSrikandi = async (
	data: PerjalananDinas,
	options?: { jenisKop?: SptSrikandiJenisKop; defaultKopSurat?: KopSurat | null }
): Promise<void> => {
	const [{ default: PizZip }, { default: Docxtemplater }, { saveAs }] = await Promise.all([
		import('pizzip'),
		import('docxtemplater'),
		import('file-saver')
	]);

	const jenisKop = options?.jenisKop ?? resolveSptSrikandiJenisKop(data, options?.defaultKopSurat);
	const templateUrl =
		jenisKop === 'bupati'
			? '/template/spt-srikandi-bupati.docx'
			: '/template/spt-srikandi-dinas.docx';

	const response = await fetch(templateUrl);
	if (!response.ok) throw new Error('Gagal mengunduh template ST SRIKANDI');

	const arrayBuffer = await response.arrayBuffer();
	const zip = new PizZip(arrayBuffer);
	const doc = new Docxtemplater(zip, {
		delimiters: { start: '{{', end: '}}' },
		linebreaks: true,
		paragraphLoop: true
	});

	const templateData = mapPerjalananDinasToSptSrikandi(data, options?.defaultKopSurat);
	doc.render(templateData);

	const blob = doc
		.getZip()
		.generate({
			type: 'blob',
			mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
		});

	const pelaksanaUtama = toSlug(templateData.pelaksana.at(0)?.nama || 'spt');
	const fileName = `ST-SRIKANDI-${jenisKop.toUpperCase()}-${pelaksanaUtama}-${data.tanggalBerangkat}.docx`;
	saveAs(blob, fileName);
};
