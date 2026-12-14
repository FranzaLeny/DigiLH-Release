import { callGeminiGenerateContent } from '@core/lib/gemini';
import { formatDate } from '@core/utils/date';
import { AppError, resolveOrThrow } from '@core/utils/error';
import { WC_NO_SPD, WC_NO_ST } from '@/core/constants/surat';
import { formatNip } from '@/core/utils/nip';

import type { PerjalananDinasLaporanRow } from './perjalanan-dinas.model';
import { findPerjalananDinasById } from './perjalanan-dinas.repository';
import {
	findLaporanByPerjalananDinasId,
	upsertLaporanPerjalananDinas
} from './perjalanan-dinas-laporan.repository';

export const formatPangkat = (
	item?: {
		pangkat?: string | null;
		golongan?: string | null;
		ruang?: string | null;
		keterangan?: string | null;
	} | null
): string => {
	const isPNS = item?.pangkat && item?.golongan && item?.ruang;
	if (isPNS) return `${item.pangkat}, ${item.golongan}/${item.ruang}`;
	if (item?.golongan?.trim()) return `Golongan ${item.golongan.trim().toUpperCase()}`;
	return '';
};

export const fillNomorSurat = (
	noTemplate?: string | null,
	noUrut?: number | string | null,
	prefix?: string
) => {
	if (!noTemplate) return '';
	return noTemplate.replace(prefix || WC_NO_ST, noUrut ? noUrut.toString() : '... ...');
};

const buildLaporanPrompt = (data: Awaited<ReturnType<typeof findPerjalananDinasById>>): string => {
	if (!data) return '';

	const rincian = (data.tujuan ?? [])
		.map((t) => t.tujuan)
		.filter(Boolean)
		.join('; ');
	const pelaksana = (data.pelaksana || [])
		.map((p) => [p.nama, p.jabatan].filter(Boolean).join(' - '))
		.join(', ');
	const nomorSt = fillNomorSurat(data.noTemplate, data.noUrut, WC_NO_ST);
	const nomorSpd = fillNomorSurat(data.spdNoTemplate, data.spdNoUrut, WC_NO_SPD);
	const tanggalSt = data.tanggal ? formatDate(data.tanggal) : '';
	const tanggalSpd = data.spdTanggal ? formatDate(data.spdTanggal) : '';
	const nomorSurat = [
		nomorSt && `Surat Tugas Nomor: ${nomorSt}${tanggalSt ? `, tanggal ${tanggalSt}` : ''}`,
		nomorSpd &&
			`Surat Perjalanan Dinas Nomor: ${nomorSpd}${tanggalSpd ? `, tanggal ${tanggalSpd}` : ''}`
	]
		.filter(Boolean)
		.join(';');

	const latarBelakang =
		data.dasar && data.dasar.length > 0
			? data.dasar
					.map((d) => d.dasar)
					.filter(Boolean)
					.join('; ')
			: '';

	return [
		nomorSurat && `Nomor Penugasan: ${nomorSurat}`,
		latarBelakang && `Dasar Penugasan: ${latarBelakang}`,
		data.jabatanTtd && `Pemberi Tugas: ${data.jabatanTtd}`,
		`Maksud: ${[data.maksudPd, data.maksudPdLanjutan].filter(Boolean).join('; ')}`,
		`Lokasi Tujuan: ${data.tempatTujuan}`,
		`Waktu Pelaksanaan: ${formatDate(data.tanggalBerangkat)} s/d ${formatDate(data.tanggalPulang)} (${data.jumlahHari} hari)`,
		rincian && `Rincian Tujuan Tugas: ${rincian}`,
		pelaksana && `Pelaksana: ${pelaksana}`
	]
		.filter(Boolean)
		.join('\n');
};

interface AiLaporanContent {
	latarBelakangUmum: string[];
	dasarHukum: string[];
	kegiatan: string;
	maksudTujuan: string;
	hasil: string[];
	kesimpulan: string;
	penutup: string;
}

export const generateLaporanWithGemini = async (
	data: Awaited<ReturnType<typeof findPerjalananDinasById>>
): Promise<AiLaporanContent> => {
	const apiKey = process.env.GEMINI_API_KEY;
	if (!apiKey) {
		throw new AppError({
			message: 'Layanan AI belum dikonfigurasi (GEMINI_API_KEY tidak ditemukan).',
			errorCode: 'AI_CONFIG_ERROR',
			statusCode: 500
		});
	}

	const prompt = buildLaporanPrompt(data);

	const systemInstruction = [
		'Anda staf administrasi Dinas Lingkungan Hidup pemerintah daerah di Indonesia.',
		'Susun laporan perjalanan dinas dalam bahasa Indonesia baku sesuai EYD, formal birokrasi, tanpa typo, berdasarkan data surat tugas.',
		'Keluaran: JSON dengan properti:',
		'latarBelakangUmum: narasi merujuk surat panggilan/undangan/nota dinas/memo pejabat berwenang (nomor, tanggal, perihal).',
		'dasarHukum: narasi merujuk nomor dan tanggal Surat Tugas dan Surat Perjalanan Dinas.',
		'maksudTujuan: maksud perjalanan dinas sesuai Surat Tugas dan SPD.',
		'kegiatan: 1-2 kalimat aktivitas di lokasi, termasuk waktu dan tempat tujuan.',
		'hasil: 2-4 butir capaian teknis; tiap butir diawali "Terlaksananya", "Tercapainya", "Teridentifikasinya", atau "Diperolehnya"; jangan memakai awalan aktif ("Melakukan", "Melaksanakan") dan jangan menyebut pelaporan kepada atasan.',
		'kesimpulan: 1 paragraf ringkas berisi evaluasi, rekomendasi tindak lanjut teknis, dan saran bagi pimpinan.',
		'penutup: 1-2 kalimat penutup laporan, memuat pernyataan bahwa laporan disusun sebagai pertanggungjawaban pelaksanaan perjalanan dinas dan ucapan terima kasih kepada pimpinan.'
	].join(' ');

	const responseSchema = {
		type: 'OBJECT',
		properties: {
			latarBelakangUmum: { type: 'ARRAY', items: { type: 'STRING' } },
			dasarHukum: { type: 'ARRAY', items: { type: 'STRING' } },
			maksudTujuan: { type: 'STRING' },
			kegiatan: { type: 'STRING' },
			hasil: { type: 'ARRAY', items: { type: 'STRING' } },
			kesimpulan: { type: 'STRING' },
			penutup: { type: 'STRING' }
		},
		required: [
			'latarBelakangUmum',
			'dasarHukum',
			'maksudTujuan',
			'kegiatan',
			'hasil',
			'kesimpulan',
			'penutup'
		]
	};

	const res = await callGeminiGenerateContent({ apiKey, prompt, systemInstruction, responseSchema });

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

	const rawText = resJson?.candidates?.[0]?.content?.parts?.[0]?.text;
	if (!rawText) {
		throw new AppError({
			message: 'Tanggapan dari Gemini AI kosong.',
			errorCode: 'AI_INVALID_RESPONSE',
			statusCode: 500
		});
	}

	let parsed: AiLaporanContent;
	try {
		parsed = JSON.parse(rawText) as AiLaporanContent;
	} catch {
		throw new AppError({
			message: 'Gagal memproses format tanggapan dari Gemini AI.',
			errorCode: 'AI_PARSE_ERROR',
			statusCode: 500
		});
	}

	if (
		!parsed ||
		!Array.isArray(parsed.latarBelakangUmum) ||
		parsed.latarBelakangUmum.length === 0 ||
		!Array.isArray(parsed.dasarHukum) ||
		parsed.dasarHukum.length === 0 ||
		!parsed.kegiatan ||
		!Array.isArray(parsed.hasil) ||
		parsed.hasil.length === 0 ||
		!parsed.kesimpulan
	) {
		throw new AppError({
			message: 'Tanggapan Gemini AI tidak memuat poin hasil yang valid.',
			errorCode: 'AI_EMPTY_RESPONSE',
			statusCode: 500
		});
	}

	return {
		dasarHukum: parsed.dasarHukum.map((h) => String(h).trim()).filter(Boolean),
		latarBelakangUmum: parsed.latarBelakangUmum.map((h) => String(h).trim()).filter(Boolean),
		maksudTujuan: String(parsed.maksudTujuan || '').trim(),
		kegiatan: String(parsed.kegiatan || '').trim(),
		hasil: parsed.hasil.map((h) => String(h).trim()).filter(Boolean),
		kesimpulan: String(parsed.kesimpulan || '').trim(),
		penutup: String(parsed.penutup || '').trim()
	};
};

export const createOrReplaceLaporan = async (
	perjalananDinasId: string,
	userId?: string
): Promise<PerjalananDinasLaporanRow> => {
	const pd = await resolveOrThrow(() => findPerjalananDinasById({ id: perjalananDinasId }), {
		id: perjalananDinasId,
		dataName: 'Perjalanan Dinas'
	});

	const aiContent = await generateLaporanWithGemini(pd);

	const pelaksanaUtama = pd.pelaksana?.at(0);
	const pangkat = formatPangkat(pelaksanaUtama?.pangkatGolongan);
	const nip = formatNip(pelaksanaUtama?.nip, 'NIP');
	const ttdLines = [pangkat, nip].filter(Boolean);

	const laporan = await upsertLaporanPerjalananDinas({
		data: {
			perjalananDinasId: pd.id,
			umum: aiContent.latarBelakangUmum,
			dasar: aiContent.dasarHukum,
			maksudTujuan: aiContent.maksudTujuan,
			kegiatan: aiContent.kegiatan,
			hasil: aiContent.hasil,
			kesimpulan: aiContent.kesimpulan || 'Demikian laporan disampaikan untuk menjadi periksa.',
			penutup:
				aiContent.penutup || 'Demikian laporan ini dibuat untuk dipergunakan sebagaimana mestinya.',
			tempatTtd: pd.tempatTtd || 'Lewoleba',
			tanggalLaporan: pd.tanggalPulang || pd.tanggalBerangkat,
			namaTtd: pelaksanaUtama?.nama || '',
			jabatanTtd: pelaksanaUtama?.jabatan || '',
			pangkatTtd: pangkat || null,
			nipTtd: pelaksanaUtama?.nip || null,
			ttdLines,
			createdBy: userId,
			updatedBy: userId
		}
	});

	return laporan;
};

export const getOrGenerateLaporan = async (
	perjalananDinasId: string,
	params?: { regenerate?: boolean },
	userId?: string
): Promise<PerjalananDinasLaporanRow> => {
	if (!params?.regenerate) {
		const existing = await findLaporanByPerjalananDinasId({ perjalananDinasId });
		if (existing) {
			return existing;
		}
	}

	return await createOrReplaceLaporan(perjalananDinasId, userId);
};
