import type { KopSuratRow } from '@/features/umum/kop-surat/types';
import { formatLongDate } from '@/shared/utils/date';
import { formatNip } from '@/shared/utils/nip';
import { toSlug } from '@/shared/utils/text';
import type { LabPengujianDetailData } from '../types';
import {
	formatLhpBakuMutu,
	formatLhpKeterangan,
	formatLhpNilaiHasil,
	formatLhpNomor
} from './format-lhp';
import { groupParameterLhp } from './group-parameter';

export type KopSuratDetail = KopSuratRow;

type LhuItemData = {
	parameter: string;
	metode: string;
	unit: string;
	hasil: string;
	baku_mutu: string;
	ket: string;
};

type LhuGroupData = { label: string; items: LhuItemData[] };

type LhuDocxData = {
	kop_1: string;
	kop_2: string;
	kop_n: string[];
	nomor: string;
	hari_tanggal: string;
	jenis_contoh: string;
	lokasi: string;
	kondisi_contoh: string;
	jumlah_parameter: string;
	metode_uji: string;
	metode_sampling: string;
	persyaratan: string;
	groups: LhuGroupData[];
	tempat_ttd: string;
	tanggal_laporan: string;
	jabatan_ttd: string;
	nama_ttd: string;
	pangkat_ttd: string;
	nip_ttd: string;
};

const DEFAULT_KOP_LINES = [
	'PEMERINTAH KABUPATEN LEMBATA',
	'DINAS LINGKUNGAN HIDUP',
	'UPTD LABORATORIUM LINGKUNGAN HIDUP',
	'Jl. Trans Lembata, Lewoleba, Kabupaten Lembata, Nusa Tenggara Timur'
];

export const mapLabPengujianToLhuDocx = (
	data: LabPengujianDetailData,
	kopSurat: KopSuratDetail | null
): LhuDocxData => {
	const rawKop = kopSurat
		? [
				kopSurat.topBaris1,
				kopSurat.topBaris2,
				kopSurat.topBaris3,
				kopSurat.topBaris4,
				kopSurat.topBaris5,
				kopSurat.topBaris6
			].filter((line): line is string => !!line?.trim())
		: [];

	const kopLines = rawKop.length > 0 ? rawKop.map((line) => line.trim()) : DEFAULT_KOP_LINES;

	const jumlahParameter = data.parameterPengujian?.trim()
		? data.parameterPengujian.trim()
		: `${data.detail?.length ?? 0} Parameter`;

	const groups: LhuGroupData[] = groupParameterLhp(data.detail).map((group) => ({
		label: group.rawLabel,
		items: group.items.map((item) => ({
			parameter: item.row.namaParameter || '-',
			metode: item.row.metode || '-',
			unit: item.row.satuan || '-',
			hasil: formatLhpNilaiHasil(item.row.hasil),
			baku_mutu: formatLhpBakuMutu(item.row.bakuMutu),
			ket: formatLhpKeterangan(item.row.keterangan, item.row.rasioCiLij)
		}))
	}));

	return {
		kop_1: kopLines[0] || '',
		kop_2: kopLines[1] || '',
		kop_n: kopLines.slice(2),
		nomor: formatLhpNomor(data),
		hari_tanggal: formatLongDate(data.tanggalSampling) || '-',
		jenis_contoh: data.jenisContoh || '-',
		lokasi: data.namaLokasi || '-',
		kondisi_contoh: data.kondisiContoh || '-',
		jumlah_parameter: jumlahParameter,
		metode_uji: data.metodePengujian || '-',
		metode_sampling: data.metodeSampling || '-',
		persyaratan: data.persyaratanKesesuaian || '-',
		groups,
		tempat_ttd: data.tempatTtd || 'Lewoleba',
		tanggal_laporan: formatLongDate(data.tanggal) || '',
		jabatan_ttd: data.penandatangan2Jabatan || '',
		nama_ttd: data.penandatangan2Nama || '',
		pangkat_ttd: data.penandatangan2Pangkat || '',
		nip_ttd: formatNip(data.penandatangan2Nip, 'NIP') || ''
	};
};

export const generateLhpDocx = async (
	data: LabPengujianDetailData,
	kopSurat: KopSuratDetail | null
): Promise<void> => {
	const [{ default: PizZip }, { default: Docxtemplater }, { saveAs }] = await Promise.all([
		import('pizzip'),
		import('docxtemplater'),
		import('file-saver')
	]);

	const response = await fetch('/template/lhu-lab.docx');
	if (!response.ok) throw new Error('Gagal mengunduh template LHU');

	const arrayBuffer = await response.arrayBuffer();
	const zip = new PizZip(arrayBuffer);
	const doc = new Docxtemplater(zip, { linebreaks: true, paragraphLoop: true });

	const templateData = mapLabPengujianToLhuDocx(data, kopSurat);
	doc.render(templateData);

	const blob = doc
		.getZip()
		.generate({
			type: 'blob',
			mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
		});

	const slugLokasi = toSlug(data.namaLokasi || 'lhu');
	const tanggalIso = (data.tanggal || '').slice(0, 10);
	const fileName = `LHU-${slugLokasi}-${tanggalIso}.docx`;
	saveAs(blob, fileName);
};
