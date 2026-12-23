import type { KopSurat } from '@/features/umum/kop-surat/types';
import { formatLongDate, formatRange } from '@/shared/utils/date';
import { resolveNomorSuratPreview } from '@/shared/utils/format';
import { formatNip } from '@/shared/utils/nip';
import { toSlug } from '@/shared/utils/text';
import type { NotaDinasPdDetail } from '../types';
import { formatKodeRekeningText, formatPembebananKegiatanText } from './format-pembebanan';

const mapPoinRows = (labelNo: string, label: string, items: string[]) => {
	const list = items.length > 0 ? items : ['-'];
	return list.map((teks, idx) => ({
		label_no: idx === 0 ? labelNo : '',
		label: idx === 0 ? label : '',
		colon: idx === 0 ? ':' : '',
		item_no: list.length > 1 ? `${idx + 1}) ` : '',
		teks
	}));
};

export const mapNotaDinasToDocx = (data: NotaDinasPdDetail, defaultKopSurat?: KopSurat | null) => {
	const kopSurat = data.kopSurat || defaultKopSurat;
	const kopLines = [
		kopSurat?.topBaris3,
		kopSurat?.topBaris4,
		kopSurat?.topBaris5,
		kopSurat?.topBaris6
	].filter((line): line is string => Boolean(line?.trim()));

	const nomorSurat =
		resolveNomorSuratPreview({
			template: data.noTemplate,
			penomoranTemplate: data.penomoran?.template,
			tanggal: data.tanggal,
			sifat: 'B',
			klasifikasiKode: data.klasifikasi?.kode,
			kode: data.penomoran?.kode,
			kodeSkpd: data.penomoran?.kodeSkpd,
			noUrut: data.noUrut,
			noPlaceholder: '... ...'
		}) || (data.noUrut ? String(data.noUrut) : '... ...');

	const pelaksanaSorted = [...(data.pelaksana ?? [])].sort(
		(a, b) => (a.nomorUrut ?? 0) - (b.nomorUrut ?? 0)
	);
	const pelaksanaList =
		pelaksanaSorted.length > 0 ? pelaksanaSorted : [{ nama: '-', jabatan: '-', nip: null }];

	const { kodeRekeningText, pembebananKegiatanText } = {
		pembebananKegiatanText: formatPembebananKegiatanText(data),
		kodeRekeningText: formatKodeRekeningText(data)
	};

	return {
		kop_1: kopSurat?.topBaris1 || '',
		kop_2: kopSurat?.topBaris2 || '',
		kop_n: kopLines,
		nomor_surat: nomorSurat,
		dasar_rows: mapPoinRows('1.', 'Dasar', data.dasar),
		latar_belakang_kinerja: data.latarBelakangKinerja,
		latar_belakang_masalah: data.latarBelakangMasalah,
		pelaksana: pelaksanaList.map((p, idx) => ({
			no: pelaksanaList.length > 1 ? `${idx + 1}.` : '',
			nama: p.nama,
			jabatan: p.jabatan || '-'
		})),
		waktu_pelaksanaan: `${formatRange({ startDate: data.tanggalBerangkat, endDate: data.tanggalPulang })} (${data.jumlahHari} hari)`,
		tempat_tujuan: data.tempatTujuan || '-',
		maksud_pd: data.maksudPd || '-',
		hasil_rows: mapPoinRows('7.', 'Hasil yang akan dicapai', data.hasilDiharapkan),
		pembebanan_kegiatan_teks: pembebananKegiatanText,
		pembebanan_rekening_teks: kodeRekeningText,
		pernyataan_dana: data.pernyataanDana,
		tempat_ttd: data.tempatTtd || 'Lewoleba',
		tanggal_surat: data.tanggal ? formatLongDate(data.tanggal) : '........................',
		jabatan_ttd: (data.jabatanTtd || 'KEPALA SKPD').toUpperCase(),
		nama_ttd: data.namaTtd || '',
		nip_ttd: data.nipTtd ? formatNip(data.nipTtd, 'NIP') : ''
	};
};

export const generateNotaDinasDocx = async (
	data: NotaDinasPdDetail,
	defaultKopSurat?: KopSurat | null
): Promise<void> => {
	const [{ default: PizZip }, { default: Docxtemplater }, { saveAs }] = await Promise.all([
		import('pizzip'),
		import('docxtemplater'),
		import('file-saver')
	]);

	const response = await fetch('/template/nota-dinas-pd.docx');
	if (!response.ok) throw new Error('Gagal mengunduh template Nota Dinas PD');

	const arrayBuffer = await response.arrayBuffer();
	const zip = new PizZip(arrayBuffer);
	const doc = new Docxtemplater(zip, {
		linebreaks: true,
		paragraphLoop: true,
		nullGetter: () => ''
	});

	const templateData = mapNotaDinasToDocx(data, defaultKopSurat);
	doc.render(templateData);

	const blob = doc
		.getZip()
		.generate({
			type: 'blob',
			mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
		});

	const slug = toSlug(data.namaKegiatan || data.perihal || 'nota-dinas-pd').slice(0, 48);
	saveAs(blob, `Nota-Dinas-PD-${slug}-${data.tanggal}.docx`);
};
