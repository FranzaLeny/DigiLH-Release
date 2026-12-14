import { callGeminiGenerateContent } from '@core/lib/gemini';
import { AppError } from '@core/utils/error';

import type {
	BeritaGenerateAiInput,
	BeritaGenerateAiOutput,
	BeritaTipTapDoc,
	BeritaTipTapNode
} from './berita.model';

export interface BeritaAiBagian {
	tipe?: 'paragraph' | 'heading' | 'blockquote' | string;
	teks?: string;
}

export const buildBeritaPrompt = (data: BeritaGenerateAiInput): string => {
	const parts: string[] = [`Nama Kegiatan / Acara: ${data.namaKegiatan.trim()}`];

	if (data.waktuTempat?.trim()) {
		parts.push(`Waktu dan Tempat Pelaksanaan: ${data.waktuTempat.trim()}`);
	}
	if (data.penyelenggara?.trim()) {
		parts.push(`Penyelenggara / Bidang: ${data.penyelenggara.trim()}`);
	}
	if (data.pejabatTokoh?.trim()) {
		parts.push(`Pejabat / Tokoh Kunci yang Hadir: ${data.pejabatTokoh.trim()}`);
	}
	if (data.tujuanAcara?.trim()) {
		parts.push(`Tujuan: ${data.tujuanAcara.trim()}`);
	}
	if (data.peserta?.trim()) {
		parts.push(`Peserta yang Hadir: ${data.peserta.trim()}`);
	}
	if (data.kutipanPimpinan?.trim()) {
		parts.push(`Kutipan: ${data.kutipanPimpinan.trim()}`);
	}
	if (data.tindakLanjut?.trim()) {
		parts.push(`Rencana Tindak Lanjut / Hasil: ${data.tindakLanjut.trim()}`);
	}
	if (data.catatanTambahan?.trim()) {
		parts.push(`Catatan Tambahan: ${data.catatanTambahan.trim()}`);
	}

	return parts.join('\n');
};

export const convertBeritaToTipTap = (
	input:
		| BeritaAiBagian[]
		| {
				lead?: string;
				tujuanDanLatarBelakang?: string;
				pesertaKegiatan?: string;
				arahanPimpinan?: string;
				tindakLanjutDanHasil?: string;
				penutup?: string;
				bagian?: BeritaAiBagian[];
		  }
): BeritaTipTapDoc => {
	const content: BeritaTipTapNode[] = [];

	const rawBagian = Array.isArray(input) ? input : Array.isArray(input.bagian) ? input.bagian : null;

	if (rawBagian && rawBagian.length > 0) {
		for (const item of rawBagian) {
			const text = String(item.teks || '').trim();
			if (!text) continue;

			if (item.tipe === 'heading') {
				content.push({ type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text }] });
			} else if (item.tipe === 'blockquote') {
				content.push({
					type: 'blockquote',
					content: [{ type: 'paragraph', content: [{ type: 'text', text }] }]
				});
			} else {
				content.push({ type: 'paragraph', content: [{ type: 'text', text }] });
			}
		}
	} else if (!Array.isArray(input)) {
		if (input.lead?.trim()) {
			content.push({ type: 'paragraph', content: [{ type: 'text', text: input.lead.trim() }] });
		}
		if (input.tujuanDanLatarBelakang?.trim()) {
			content.push({
				type: 'heading',
				attrs: { level: 2 },
				content: [{ type: 'text', text: 'Urgensi dan Tujuan Pelaksanaan' }]
			});
			content.push({
				type: 'paragraph',
				content: [{ type: 'text', text: input.tujuanDanLatarBelakang.trim() }]
			});
		}
		if (input.pesertaKegiatan?.trim()) {
			content.push({
				type: 'paragraph',
				content: [{ type: 'text', text: input.pesertaKegiatan.trim() }]
			});
		}
		if (input.arahanPimpinan?.trim()) {
			content.push({
				type: 'heading',
				attrs: { level: 2 },
				content: [{ type: 'text', text: 'Arahan Pimpinan' }]
			});
			content.push({
				type: 'blockquote',
				content: [{ type: 'paragraph', content: [{ type: 'text', text: input.arahanPimpinan.trim() }] }]
			});
		}
		if (input.tindakLanjutDanHasil?.trim()) {
			content.push({
				type: 'heading',
				attrs: { level: 2 },
				content: [{ type: 'text', text: 'Hasil dan Rencana Tindak Lanjut' }]
			});
			content.push({
				type: 'paragraph',
				content: [{ type: 'text', text: input.tindakLanjutDanHasil.trim() }]
			});
		}
		if (input.penutup?.trim()) {
			content.push({ type: 'paragraph', content: [{ type: 'text', text: input.penutup.trim() }] });
		}
	}

	if (content.length === 0) {
		content.push({ type: 'paragraph', content: [{ type: 'text', text: '' }] });
	}

	return { type: 'doc', content };
};

export const generateBeritaWithAi = async (
	data: BeritaGenerateAiInput
): Promise<BeritaGenerateAiOutput> => {
	const apiKey = process.env.GEMINI_API_KEY;
	if (!apiKey) {
		throw new AppError({
			message: 'Layanan AI belum dikonfigurasi (GEMINI_API_KEY tidak ditemukan).',
			errorCode: 'AI_CONFIG_ERROR',
			statusCode: 500
		});
	}

	const prompt = buildBeritaPrompt(data);

	const systemInstruction = [
		'Anda adalah jurnalis senior dan pranata humas profesional di Dinas Lingkungan Hidup (DLH) pemerintah daerah di Indonesia.',
		'Tugas Anda adalah menyusun artikel berita kedinasan yang akurat, mengalir secara alami, komunikatif, dan mudah dipahami publik berdasarkan data kegiatan yang diberikan.',
		'',
		'PRINSIP AKURASI & KETERBACAAN:',
		'1. Anti-Halusinasi: Gunakan HANYA fakta, nama pejabat, jabatan, tanggal, lokasi, dan angka yang tertera pada input. Jangan mengarang fakta baru. Jika detail tertentu tidak tersedia, susun kalimat secara umum tanpa mengurangi bobot berita.',
		'2. Gaya Bahasa Mengalir: Gunakan Bahasa Indonesia baku sesuai EYD yang lugas dan modern. Hindari kalimat pasif yang bertele-tele atau bahasa birokrasi yang kaku.',
		'3. Nyaman Dibaca: Satu paragraf maksimal 4 kalimat efektif agar tidak menumpuk (wall of text). Gunakan transisi antarparagraf yang mulus.',
		'4. Struktur Piramida Terbalik: Awali dengan Lead (teras berita) yang merangkum inti 5W+1H di paragraf pertama, lalu kembangkan isi berita secara kreatif, dinamis, dan mengalir sesuai konteks data.',
		'',
		'ATURAN KELUARAN (JSON MURNI):',
		'Keluarkan HANYA objek JSON valid tanpa pembuka/penutup markdown (seperti ```json) dengan struktur properti berikut:',
		'- "judul": (string) Judul berita aktif, lugas, dan ramah SEO. "MAKSIMAL 55 KARAKTER", tanpa tanda petik.',
		'- "ringkasan": (string) Intisari berita dalam 1-2 kalimat padat. "MAKSIMAL 160 KARAKTER".',
		'- "captionGambar": (string) Satu kalimat takarir foto sampul yang menjelaskan aktivitas dan konteks kegiatan secara representatif. "MAKSIMAL 255 KARAKTER".',
		'- "tags": (array of strings) 3 sampai 5 kata kunci relevan dalam huruf kecil format kebab-case (contoh: ["pengelolaan-sampah", "dlh", "lingkungan-hidup"]).',
		'- "isiBerita": (array of objects) Rangkaian elemen artikel yang Anda susun secara kreatif agar berita hidup dan enak dibaca. Setiap objek wajib memiliki properti "tipe" dan "teks":',
		'  * "tipe": Pilih salah satu dari "paragraph" (narasi berita), "heading" (sub-judul kontekstual 3-6 kata), atau "blockquote" (kutipan langsung pejabat/narasumber diapit tanda petik ganda beserta atribusinya).',
		'  * "teks": Isi teks lengkap dari elemen tersebut.',
		'',
		'KOMPONEN "isiBerita" (Susun Urutannya Secara Kreatif & Mengalir):',
		'- Wajib memuat minimal 2 "paragraph" (mencakup Lead 5W+1H serta penjabaran konteks/jalannya kegiatan).',
		'- Bebas mengombinasikan "heading", "blockquote" (jika ada data arahan/kutipan pada input), serta "paragraph" tambahan (untuk ulasan hasil atau rencana tindak lanjut jika datanya tersedia) agar artikel utuh dan berimbang.',
		'- Isi berita boleh dikembangkan minimal 8  paragraf dan yang terdiri dari 2 hingga 4 kalimat, tapi tetap mengacu pada data yang diberikan',
		'- Tidak boleh ada sub judul. "heading" hanya boleh ada jika memang benar2 dibutuhkan untuk memercantik tulisan bukan merupakan sub judul dari berita'
	].join('\n');

	const responseSchema = {
		type: 'OBJECT',
		properties: {
			judul: { type: 'STRING' },
			waktuBaca: { type: 'STRING' },
			ringkasan: { type: 'STRING' },
			captionGambar: { type: 'STRING' },
			tags: { type: 'ARRAY', items: { type: 'STRING' } },
			isiBerita: {
				type: 'ARRAY',
				items: {
					type: 'OBJECT',
					properties: {
						tipe: { type: 'STRING', enum: ['paragraph', 'heading', 'blockquote'] },
						teks: { type: 'STRING' }
					},
					required: ['tipe', 'teks']
				}
			}
		},
		required: ['judul', 'waktuBaca', 'ringkasan', 'captionGambar', 'tags', 'isiBerita']
	};

	const res = await callGeminiGenerateContent({ apiKey, prompt, systemInstruction, responseSchema });
	if (!res.ok) {
		const errorText = await res.text().catch(() => '');
		throw new AppError({
			message: `Gagal memanggil layanan Gemini AI: ${res.statusText || res.status}`,
			errorCode: 'AI_SERVICE_ERROR',
			statusCode: 500,
			detail: errorText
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

	let parsed: {
		judul?: string;
		ringkasan?: string;
		captionGambar?: string;
		tags?: string[];
		isiBerita?: BeritaAiBagian[];
		lead?: string;
		waktuBaca?: string;
	};

	try {
		parsed = JSON.parse(rawText);
	} catch {
		throw new AppError({
			message: 'Gagal memproses format tanggapan dari Gemini AI.',
			errorCode: 'AI_PARSE_ERROR',
			statusCode: 500
		});
	}

	if (!parsed?.judul || !parsed.ringkasan || (!parsed.isiBerita && !parsed.lead)) {
		throw new AppError({
			message: 'Tanggapan Gemini AI tidak memuat data berita yang lengkap.',
			errorCode: 'AI_EMPTY_RESPONSE',
			statusCode: 500
		});
	}

	const konten = convertBeritaToTipTap(parsed.isiBerita || parsed);

	const tags = Array.isArray(parsed.tags)
		? parsed.tags
				.map((t) =>
					String(t)
						.toLowerCase()
						.trim()
						.replace(/^[#@\s]+/, '')
						.replace(/[^\w\s-]/g, '')
						.replace(/[\s_]+/g, '-')
						.slice(0, 50)
				)
				.filter(Boolean)
				.slice(0, 5)
		: [];

	return {
		judul: String(parsed.judul || '')
			.trim()
			.slice(0, 255),
		ringkasan: String(parsed.ringkasan || '').trim(),
		tags,
		captionGambar: String(parsed.captionGambar || '')
			.trim()
			.slice(0, 255),
		konten,
		waktuBaca: String(parsed.waktuBaca || '')
	};
};
