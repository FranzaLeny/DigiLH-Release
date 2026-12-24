import { AppError } from '@core/utils/error';

export const DEFAULT_GEMINI_MODELS = [
	'gemini-helium',
	'gemini-4-hydrogen',
	'gemini-3.8-flash',
	'gemini-3.6-flash',
	'gemini-3.5-flash-lite',
	'gemini-3.1-flash-lite',
	'gemini-3-flash',
	'gemini-2.5-flash-lite'
];

export interface CallGeminiGenerateContentParams {
	apiKey?: string;
	prompt: string;
	systemInstruction?: string;
	responseSchema?: Record<string, unknown>;
	models?: string[];
}

export const callGeminiGenerateContent = async ({
	apiKey,
	prompt,
	systemInstruction,
	responseSchema,
	models = DEFAULT_GEMINI_MODELS
}: CallGeminiGenerateContentParams): Promise<Response> => {
	const key = apiKey || process.env.GEMINI_API_KEY;
	if (!key) {
		throw new AppError({
			message: 'Layanan AI belum dikonfigurasi (GEMINI_API_KEY tidak ditemukan).',
			errorCode: 'AI_CONFIG_ERROR',
			statusCode: 500
		});
	}

	const payload: {
		contents: Array<{ parts: Array<{ text: string }> }>;
		systemInstruction?: { parts: Array<{ text: string }> };
		generationConfig?: { responseMimeType: string; responseSchema: Record<string, unknown> };
	} = { contents: [{ parts: [{ text: prompt }] }] };

	if (systemInstruction) {
		payload.systemInstruction = { parts: [{ text: systemInstruction }] };
	}

	if (responseSchema) {
		payload.generationConfig = { responseMimeType: 'application/json', responseSchema };
	}

	for await (const model of models) {
		const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;
		const res = await fetch(url, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(payload),
			signal: AbortSignal.timeout(10000)
		}).catch(() => {
			console.info({ model });

			return null;
		});
		if (res?.ok && process.env.NODE_ENV !== 'test') {
			console.info('Gemini model selected:', model);
			return res;
		}
	}

	const fallbackUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=${key}`;
	return await fetch(fallbackUrl, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(payload)
	});
};
