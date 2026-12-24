import { callGeminiGenerateContent } from '@core/lib/gemini';
import { formatDate } from '@core/utils/date';
import { AppError } from '@core/utils/error';

import type { NotaDinasRkaReference } from './nota-dinas-pd.model';

export interface NotaDinasAiContent {
	perihal: string;
	dasar: string;
	latarBelakangKinerja: string;
	latarBelakangMasalah: string;
	tempatTujuan: string;
	maksudPd: string;
	hasilDiharapkan: string[];
}

const EXCLUDED_DASAR_PATTERN = /\b(disposisi|nota[\s-]+dinas)\b/i;

export const filterDasarNotaDinas = (items: readonly string[]): string[] =>
	items
		.map((item) => item.trim())
		.filter((item) => item.length > 0 && !EXCLUDED_DASAR_PATTERN.test(item));

const parseGeminiJson = <T>(rawText: string | undefined): T => {
	if (!rawText) {
		throw new AppError({
			message: 'Tanggapan dari Gemini AI kosong.',
			errorCode: 'AI_INVALID_RESPONSE',
			statusCode: 500
		});
	}

	try {
		return JSON.parse(rawText) as T;
	} catch {
		throw new AppError({
			message: 'Gagal memproses format tanggapan dari Gemini AI.',
			errorCode: 'AI_PARSE_ERROR',
			statusCode: 500
		});
	}
};

export const generateNotaDinasWithGemini = async (params: {
	namaSkpd: string;
	namaKegiatan?: string | null;
	dasar: string[];
	tanggalBerangkat: string;
	tanggalPulang: string;
	jumlahHari: number;
	tempatTujuan: string;
	maksudPd: string;
	pembebananKegiatan?: string | null;
	sumberDana?: string | null;
	kodeRekening?: string | null;
	pelaksana: Array<{ nama: string; jabatan: string }>;
	referensiRka?: NotaDinasRkaReference | null;
}): Promise<NotaDinasAiContent> => {
	const {
		namaSkpd,
		namaKegiatan,
		dasar,
		tanggalBerangkat,
		tanggalPulang,
		jumlahHari,
		tempatTujuan,
		maksudPd,
		pembebananKegiatan,
		sumberDana,
		kodeRekening,
		pelaksana,
		referensiRka
	} = params;

	const pelaksanaStr = pelaksana.map((p) => `${p.nama} (${p.jabatan})`).join(', ');

	const prompt = [
		`SKPD/OPD: ${namaSkpd}`,
		namaKegiatan && `Nama Kegiatan: ${namaKegiatan}`,
		dasar.length > 0 && `Dasar: ${dasar.join('; ')}`,
		...(referensiRka
			? [
					'',
					'Referensi RKA:',
					`- Program: ${referensiRka.kodeProgram} - ${referensiRka.namaProgram}`,
					`- Kegiatan: ${referensiRka.kodeGiat} - ${referensiRka.namaGiat}`,
					`- Sub Kegiatan: ${referensiRka.kodeSubGiat} - ${referensiRka.namaSubGiat}`,
					referensiRka.sumberDana && `- Sumber Dana: ${referensiRka.sumberDana}`
				]
			: []),
		'',
		'Rincian Perjalanan Dinas:',
		`- Pelaksana: ${pelaksanaStr}`,
		`- Waktu: ${formatDate(tanggalBerangkat)} s/d ${formatDate(tanggalPulang)} (${jumlahHari} hari)`,
		`- Tempat Tujuan: ${tempatTujuan}`,
		`- Maksud: ${maksudPd}`,
		pembebananKegiatan && `- Pembebanan Kegiatan/Sub Kegiatan: ${pembebananKegiatan}`,
		sumberDana && `- Sumber Dana: ${sumberDana}`,
		kodeRekening && `- Kode Rekening: ${kodeRekening}`
	]
		.filter((line) => line !== false && line !== null && line !== undefined)
		.join('\n');

	const systemInstruction = [
		'Anda staf administrasi pemerintah daerah Kabupaten Lembata.',
		'Susun bagian naratif Nota Dinas Perjalanan Dinas sesuai Lampiran I.a Peraturan Bupati Lembata Nomor 42 Tahun 2025 dalam bahasa Indonesia baku sesuai EYD dan formal birokrasi.',
		'ATURAN WAJIB NAMA RKA: Saat menyebut nama Program, nama Kegiatan, atau nama Sub Kegiatan dari data Referensi RKA, Anda WAJIB mempertahankannya persis sesuai redaksi asli.',
		'DILARANG memparafrase, menyingkat, menambah, atau mengubah makna nama Program, Kegiatan, maupun Sub Kegiatan tersebut, kecuali untuk memperbaiki typo ejaan yang jelas atau menyesuaikan kapitalisasi huruf (Title Case / Sentence Case).',
		'Keluaran JSON dengan properti:',
		'perihal: 1 kalimat ringkas, padat, dan jelas yang menjelaskan perihal Nota Dinas untuk perjalanan dinas tersebut dalam bahasa Indonesia baku (TANPA awalan "Nota Dinas Perjalanan Dinas:" atau "Perihal:", maksimal 150 karakter, langsung pada inti kegiatan dan tujuan).',
		'dasar: 1 paragraf (bukan daftar, TANPA penomoran 1., 2., a.) yang memuat dasar pelaksanaan perjalanan dinas (seperti surat undangan/permintaan jika ada, DPA/DPPA-SKPD, serta dasar relevan lainnya). Jangan mengarang nomor surat fiktif, dan DILARANG mencantumkan Disposisi maupun Nota Dinas karena Nota Dinas ini dibuat sebelum adanya Disposisi dan menjadi dasar pembuatan Perjalanan Dinas.',
		'tempatTujuan: 1 kalimat lengkap yang memuat nama Kantor, Desa/Kelurahan, serta Kecamatan dan Kabupaten apabila tercantum di dalam Maksud Perjalanan Dinas atau data tujuan (singkat maksimal 255 karakter). tanpa ada pengatar apapun langsung saja contohnya: "Kantor Desa Kalikur, Desa Kalikur, Kecamatan Buyasuri, Kabupaten Lembata, Provinsi Nusa Tenggara Timur"',
		'maksudPd: 1 kalimat yang jelas, rinci, dan lengkap sesuai maksud pelaksanaan perjalanan dinas.',
		'latarBelakangKinerja: 1 paragraf sesuai poin 2a (rencana perjalanan dinas untuk menyukseskan kinerja kegiatan/sub kegiatan dan program dalam rangka mendukung visi dan misi SKPD yang telah dianggarkan dalam DPA/DPPA-SKPD).',
		'latarBelakangMasalah: 1 paragraf sesuai poin 2b (uraian masalah yang dihadapi OPD sesuai substansi perjalanan dinas sehingga hasilnya membantu pemecahan masalah sekaligus mendukung agenda pembangunan daerah sesuai RPJMD 2023-2027).',
		'hasilDiharapkan: array 2-4 butir uraian hasil konkret yang ingin dicapai dari pelaksanaan perjalanan dinas (wajib lebih dari satu hasil).'
	].join(' ');

	const responseSchema = {
		type: 'OBJECT',
		properties: {
			perihal: { type: 'STRING' },
			dasar: { type: 'STRING' },
			tempatTujuan: { type: 'STRING' },
			maksudPd: { type: 'STRING' },
			latarBelakangKinerja: { type: 'STRING' },
			latarBelakangMasalah: { type: 'STRING' },
			hasilDiharapkan: { type: 'ARRAY', items: { type: 'STRING' } }
		},
		required: [
			'perihal',
			'dasar',
			'tempatTujuan',
			'maksudPd',
			'latarBelakangKinerja',
			'latarBelakangMasalah',
			'hasilDiharapkan'
		]
	};

	const res = await callGeminiGenerateContent({ prompt, systemInstruction, responseSchema });
	if (!res.ok) {
		throw new AppError({
			message: `Gagal memanggil layanan Gemini AI: ${res.statusText || res.status}`,
			errorCode: 'AI_SERVICE_ERROR',
			statusCode: 500
		});
	}

	const resJson = (await res.json()) as {
		candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
	};
	const parsed = parseGeminiJson<NotaDinasAiContent>(
		resJson?.candidates?.[0]?.content?.parts?.[0]?.text
	);

	const cleanedPerihal =
		typeof parsed.perihal === 'string'
			? parsed.perihal
					.trim()
					.replace(/^(?:perihal|nota\s+dinas(?:\s+perjalanan\s+dinas)?)\s*:\s*/i, '')
					.trim()
					.slice(0, 511)
			: '';
	const cleanedDasar =
		typeof parsed.dasar === 'string' ? parsed.dasar.trim().replace(/^(?:\d+[.)]\s*)+/, '') : '';
	const aiDasar = filterDasarNotaDinas([cleanedDasar])[0] ?? '';
	const hasil = Array.isArray(parsed.hasilDiharapkan)
		? parsed.hasilDiharapkan.map((h) => String(h).trim()).filter(Boolean)
		: [];

	if (
		!cleanedPerihal ||
		!aiDasar ||
		!parsed.tempatTujuan?.trim() ||
		!parsed.maksudPd?.trim() ||
		!parsed.latarBelakangKinerja?.trim() ||
		!parsed.latarBelakangMasalah?.trim() ||
		hasil.length < 2
	) {
		throw new AppError({
			message: 'Tanggapan Gemini AI tidak memuat seluruh bagian Nota Dinas yang valid.',
			errorCode: 'AI_EMPTY_RESPONSE',
			statusCode: 500
		});
	}

	return {
		perihal: cleanedPerihal,
		dasar: aiDasar,
		tempatTujuan: parsed.tempatTujuan.trim(),
		maksudPd: parsed.maksudPd.trim(),
		latarBelakangKinerja: parsed.latarBelakangKinerja.trim(),
		latarBelakangMasalah: parsed.latarBelakangMasalah.trim(),
		hasilDiharapkan: hasil
	};
};

export interface PerjalananDinasAiContent {
	maksudPd: string;
	dasar: string[];
	tujuan: string[];
}

export const generatePerjalananDinasWithGemini = async (params: {
	namaSkpd: string;
	perihal: string;
	dasar: string[];
	hasilDiharapkan: string[];
	tanggalBerangkat: string;
	tanggalPulang: string;
	jumlahHari: number;
	tempatTujuan: string;
	maksudPd: string;
	pelaksana: Array<{ nama: string; jabatan: string }>;
}): Promise<PerjalananDinasAiContent> => {
	const pelaksanaStr = params.pelaksana.map((p) => `${p.nama} (${p.jabatan})`).join(', ');
	const prompt = [
		`SKPD/OPD: ${params.namaSkpd}`,
		`Perihal Nota Dinas: ${params.perihal}`,
		`Dasar Nota Dinas: ${params.dasar.join('; ')}`,
		`Hasil yang Diharapkan: ${params.hasilDiharapkan.join('; ')}`,
		`Pelaksana: ${pelaksanaStr}`,
		`Waktu: ${formatDate(params.tanggalBerangkat)} s/d ${formatDate(params.tanggalPulang)} (${params.jumlahHari} hari)`,
		`Tempat Tujuan: ${params.tempatTujuan}`,
		`Maksud Awal: ${params.maksudPd}`
	].join('\n');

	const systemInstruction = [
		'Anda staf administrasi pemerintah daerah Kabupaten Lembata.',
		'Susun draf Surat Perintah Tugas (SPT) Perjalanan Dinas yang ringkas, baku, dan resmi berdasarkan Nota Dinas PD.',
		'Keluarkan JSON valid sesuai schema: maksudPd (1 kalimat padat tanpa awalan kata kerja berlebihan), dasar (array 1-3 poin dasar hukum/penugasan), dan tujuan (array 1-3 poin tujuan pelaksanaan).'
	].join(' ');

	const responseSchema = {
		type: 'OBJECT',
		properties: {
			maksudPd: { type: 'STRING' },
			dasar: { type: 'ARRAY', items: { type: 'STRING' } },
			tujuan: { type: 'ARRAY', items: { type: 'STRING' } }
		},
		required: ['maksudPd', 'dasar', 'tujuan']
	};

	const res = await callGeminiGenerateContent({ prompt, systemInstruction, responseSchema });
	if (!res.ok) {
		throw new AppError({
			message: `Gagal memanggil layanan Gemini AI: ${res.statusText || res.status}`,
			errorCode: 'AI_SERVICE_ERROR',
			statusCode: 500
		});
	}

	const resJson = (await res.json()) as {
		candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
	};
	const parsed = parseGeminiJson<PerjalananDinasAiContent>(
		resJson?.candidates?.[0]?.content?.parts?.[0]?.text
	);
	return {
		maksudPd: parsed.maksudPd?.trim() || params.maksudPd,
		dasar: parsed.dasar?.filter((d) => d.trim().length > 0) || params.dasar,
		tujuan: parsed.tujuan?.filter((t) => t.trim().length > 0) || params.hasilDiharapkan
	};
};
