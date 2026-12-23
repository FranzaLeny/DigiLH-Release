import { formatLongDate } from '@/shared/utils/date';
import { formatPangkat, resolveNomorSuratPreview } from '@/shared/utils/format';
import { formatNip } from '@/shared/utils/nip';
import { toSlug } from '@/shared/utils/text';
import type { PerjalananDinas, PerjalananDinasLaporan } from '../types';

type TtdPengikut = {
	no: number;
	nip_pengikut: string;
	nama: string;
	ttd_pengikut: number;
	ada_nip: boolean;
};

type LaporanData = {
	kop_1: string;
	kop_2: string;
	kop_n: string[];
	umum: string[];
	dasar: string[];
	maksud_tujuan: string;
	kegiatan: string;
	hasil: string[];
	kesimpulan: string;
	penutup: string;
	tempat_ttd: string;
	tanggal_laporan: string;
	jabatan_ttd: string;
	nama_ttd: string;
	ttd_n: string[];
	ada_pengikut: boolean;
	pengikut: TtdPengikut[];
};

export type LaporanPdData = Pick<
	PerjalananDinas,
	| 'noTemplate'
	| 'pelaksana'
	| 'dasar'
	| 'noUrut'
	| 'spdNoTemplate'
	| 'spdNoUrut'
	| 'tanggalPulang'
	| 'maksudPd'
	| 'maksudPdLanjutan'
	| 'tujuan'
	| 'tempatTtd'
	| 'tanggalBerangkat'
> & {
	kopSurat: {
		topBaris1: string | null;
		topBaris2: string | null;
		topBaris3: string | null;
		topBaris4: string | null;
		topBaris5: string | null;
		topBaris6?: string | null;
	};
	hasil?: string[];
	tanggal: string | null;
	spdTanggal: string | null;
	klasifikasi?: PerjalananDinas['klasifikasi'];
	spdKlasifikasi?: PerjalananDinas['spdKlasifikasi'];
	penomoran?: PerjalananDinas['penomoran'];
	spdPenomoran?: PerjalananDinas['spdPenomoran'];
	skpd?: PerjalananDinas['skpd'];
};

export const mergeLaporanKopSurat = (
	defaultValue: LaporanPdData['kopSurat'],
	...arg: Array<LaporanPdData['kopSurat'] | null | undefined>
): LaporanPdData['kopSurat'] => {
	return [...arg].reduce(
		(acc: LaporanPdData['kopSurat'], curr) => {
			if (curr) {
				Object.keys(acc).forEach((key) => {
					const val = curr[key as keyof LaporanPdData['kopSurat']];
					if (val) {
						acc[key as keyof LaporanPdData['kopSurat']] = val;
					}
				});
			}
			return acc;
		},
		{
			topBaris1: defaultValue.topBaris1,
			topBaris2: defaultValue.topBaris2,
			topBaris3: defaultValue.topBaris3,
			topBaris4: defaultValue.topBaris4,
			topBaris5: defaultValue.topBaris5,
			topBaris6: defaultValue.topBaris6
		}
	);
};

const mapPengikutToTtd = (pelaksana?: LaporanPdData['pelaksana']): TtdPengikut[] => {
	if (!pelaksana?.length) return [];

	const pengikutByFlag = pelaksana.filter((p) => p.isPengikut === 1);
	const pengikutList =
		pengikutByFlag.length > 0 ? pengikutByFlag : pelaksana.length > 1 ? pelaksana.slice(1) : [];

	return pengikutList.map((p, index) => ({
		no: index + 1,
		nip_pengikut: p.nip || '',
		nama: p.nama || '',
		ttd_pengikut: index + 1,
		ada_nip: !!p.nip
	}));
};

export const mapLaporanEntityToDocx = (
	laporan: PerjalananDinasLaporan,
	kopSurat: LaporanPdData['kopSurat'],
	pelaksana?: LaporanPdData['pelaksana']
): LaporanData => {
	const kopLines = [
		kopSurat?.topBaris3,
		kopSurat?.topBaris4,
		kopSurat?.topBaris5,
		kopSurat?.topBaris6
	].filter((line): line is string => !!line?.trim());

	const tanggalLaporan = formatLongDate(laporan.tanggalLaporan);
	const pengikut = mapPengikutToTtd(pelaksana);

	return {
		kop_1: kopSurat?.topBaris1 || '',
		kop_2: kopSurat?.topBaris2 || '',
		kop_n: kopLines,
		umum: laporan.umum || [],
		dasar: laporan.dasar || [],
		maksud_tujuan: laporan.maksudTujuan || '',
		kegiatan: laporan.kegiatan || '',
		hasil: laporan.hasil || [],
		kesimpulan: laporan.kesimpulan || '(saran/rekomendasi yang perlu disampaikan)',
		penutup: laporan.penutup || 'Demikian laporan ini dibuat untuk dipergunakan sebagaimana mestinya',
		tempat_ttd: laporan.tempatTtd || 'Lewoleba',
		tanggal_laporan: tanggalLaporan,
		jabatan_ttd: laporan.jabatanTtd || '',
		nama_ttd: laporan.namaTtd || '',
		ttd_n:
			laporan.ttdLines && laporan.ttdLines.length > 0
				? laporan.ttdLines
				: [
						laporan.pangkatTtd || '',
						laporan.nipTtd ? `${formatNip(laporan.nipTtd, 'NIP')}` : ''
					].filter(Boolean),
		ada_pengikut: pengikut.length > 0,
		pengikut
	};
};

export const mapPerjalananDinasToLaporan = (data: LaporanPdData): LaporanData => {
	const kopSurat = data.kopSurat;
	const pelaksanaUtama = data.pelaksana?.at(0);
	const pengikut = mapPengikutToTtd(data.pelaksana);

	const nomorSt = resolveNomorSuratPreview({
		template: data.noTemplate,
		penomoranTemplate: data.penomoran?.template,
		tanggal: data.tanggal,
		sifat: 'B',
		klasifikasiKode: data.klasifikasi?.kode,
		kode: data.penomoran?.kode,
		kodeSkpd: data.penomoran?.kodeSkpd,
		noUrut: data.noUrut
	});
	const nomorSpd = resolveNomorSuratPreview({
		template: data.spdNoTemplate,
		penomoranTemplate: data.spdPenomoran?.template,
		tanggal: data.spdTanggal,
		sifat: 'B',
		klasifikasiKode: data.spdKlasifikasi?.kode || data.klasifikasi?.kode,
		kode: data.spdPenomoran?.kode || data.penomoran?.kode,
		kodeSkpd: data.spdPenomoran?.kodeSkpd || data.penomoran?.kodeSkpd,
		noUrut: data.spdNoUrut
	});

	const kopLines = [
		kopSurat?.topBaris3,
		kopSurat?.topBaris4,
		kopSurat?.topBaris5,
		kopSurat?.topBaris6
	].filter((line): line is string => !!line?.trim());

	const tanggalSt = formatLongDate(data.tanggal);
	const tanggalSpd = formatLongDate(data.spdTanggal);
	const tanggalLaporan = formatLongDate(data.tanggalPulang);

	const hasil =
		data.hasil && data.hasil.length > 0
			? data.hasil
			: [
					`Terlaksananya ${data.maksudPd || data.maksudPdLanjutan};`,
					'(narasikan hasil perjalanan dinas yang dilakukan)'
				];

	return {
		kop_1: kopSurat?.topBaris1 || '',
		kop_2: kopSurat?.topBaris2 || '',
		kop_n: kopLines,
		dasar: [
			nomorSt && `Surat Tugas Nomor: ${nomorSt}${tanggalSt ? `, tanggal ${tanggalSt}` : ''};`,
			nomorSpd &&
				`Surat Perjalanan Dinas Nomor: ${nomorSpd}${tanggalSpd ? `, tanggal ${tanggalSpd}` : ''}.`
		].filter(Boolean) as string[],
		umum: data.dasar.map((d, i) => `${d.dasar}${i === data.dasar.length - 1 ? '.' : ';'}`),
		maksud_tujuan: data.maksudPd || data.maksudPdLanjutan || '',
		kegiatan: data.tujuan.at(0)?.tujuan || '',
		hasil,
		kesimpulan: '(saran/rekomendasi yang perlu disampaikan)',
		penutup: 'Demikian laporan ini dibuat untuk dipergunakan sebagaimana mestinya',
		tempat_ttd: data.tempatTtd || 'Lewoleba',
		tanggal_laporan: tanggalLaporan,
		jabatan_ttd: pelaksanaUtama?.jabatan || '',
		nama_ttd: pelaksanaUtama?.nama || '',
		ttd_n: [
			formatPangkat(pelaksanaUtama?.pangkatGolongan) || '',
			pelaksanaUtama?.nip ? `${formatNip(pelaksanaUtama.nip, 'NIP')}` : ''
		].filter(Boolean),
		ada_pengikut: pengikut.length > 0,
		pengikut
	};
};

export const generateLaporanPd = async (
	data: LaporanPdData,
	laporanEntity?: PerjalananDinasLaporan | null
): Promise<void> => {
	const [{ default: PizZip }, { default: Docxtemplater }, { saveAs }] = await Promise.all([
		import('pizzip'),
		import('docxtemplater'),
		import('file-saver')
	]);

	const response = await fetch('/template/laporan-pd.docx');
	if (!response.ok) throw new Error('Gagal mengunduh template');

	const arrayBuffer = await response.arrayBuffer();

	const zip = new PizZip(arrayBuffer);
	const doc = new Docxtemplater(zip, { linebreaks: true, paragraphLoop: true });

	const templateData = laporanEntity
		? mapLaporanEntityToDocx(laporanEntity, data.kopSurat, data.pelaksana)
		: mapPerjalananDinasToLaporan(data);
	doc.render(templateData);

	const blob = doc
		.getZip()
		.generate({
			type: 'blob',
			mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
		});

	const pelaksanaUtama = toSlug(templateData.nama_ttd);
	const fileName = `Laporan-PD-${pelaksanaUtama}-${data.tanggalBerangkat}.docx`;
	saveAs(blob, fileName);
};
