import { createHash } from 'node:crypto';

import { getAppConfig } from '@shared/utils/app-config';

type UuidV7 = string & { readonly __brand: 'uuid_v7' };

type Uint8Array32 = Uint8Array & { readonly length: 32 };

function sha256Bytes(input: string): Uint8Array32 {
	const hash = createHash('sha256').update(input).digest();

	if (hash.length !== 32) {
		throw new Error('SHA-256 must produce 32 bytes');
	}

	return hash as Uint8Array32;
}

export function uuidV7FromNumberId(id: number | string): UuidV7 {
	try {
		const cleanId = typeof id === 'string' ? id.replace(/\D/g, '') : id;
		const numId = BigInt(cleanId);

		if (numId <= 0n) {
			throw new Error('id must be a positive auto-increment integer');
		}
		const BASE = new Date('2024-01-01T00:00:00Z').getTime();
		const timestampMs = BigInt(BASE) + numId * 1111n * 36n;
		const time48 = timestampMs & 0xffffffffffffn;

		const hash = sha256Bytes(`${numId}:${timestampMs.toString()}`);

		const bytes = new Uint8Array(16);

		bytes[0] = Number((time48 >> 40n) & 0xffn);
		bytes[1] = Number((time48 >> 32n) & 0xffn);
		bytes[2] = Number((time48 >> 24n) & 0xffn);
		bytes[3] = Number((time48 >> 16n) & 0xffn);
		bytes[4] = Number((time48 >> 8n) & 0xffn);
		bytes[5] = Number(time48 & 0xffn);

		bytes[6] = (hash[0] & 0x0f) | 0x70;
		bytes[7] = hash[1];

		bytes[8] = (hash[2] & 0x3f) | 0x80;

		for (let i = 9; i < 16; i++) {
			bytes[i] = hash[i - 6];
		}

		const toHex = (start: number, end: number) =>
			Buffer.from(bytes.subarray(start, end)).toString('hex');

		const uuid =
			`${toHex(0, 4)}-` +
			`${toHex(4, 6)}-` +
			`${toHex(6, 8)}-` +
			`${toHex(8, 10)}-` +
			`${toHex(10, 16)}`;

		return uuid as UuidV7;
	} catch (error) {
		console.error(`Failed to generate UUIDv7 from id: ${id}`);
		throw new Error(`Failed to generate UUIDv7 from id: ${id}. Error: ${(error as Error).message}`);
	}
}

type SkpdParams = {
	id_sub_skpd?: number | string | null;
	id_unit?: number | string | null;
	id_skpd?: number | string | null;
};

const getSubSkpdItemValue = (
	skpd: SkpdParams,
	params: { prefix?: unknown; id?: number | string; suffix?: unknown; tahun?: string | number }
) => {
	const subSkpdId = skpd.id_sub_skpd || skpd.id_unit || skpd.id_skpd || '';
	const prefix = params.prefix ?? '';
	const id = params.id ?? '';
	const suffix = params.suffix ?? '';
	const tahun = params.tahun ?? '';
	return `${prefix}${tahun}${subSkpdId}${id}${suffix}`;
};

export const generateRkaSubGiatId = (
	skpd: SkpdParams,
	params: { id_jadwal: number | string; id_sub_giat: number | string; suffix?: number | string }
) => {
	const mergeNumber = getSubSkpdItemValue(skpd, {
		id: params.id_sub_giat,
		prefix: params.id_jadwal,
		suffix: params.suffix
	});
	return uuidV7FromNumberId(mergeNumber);
};

export const generateRkaSubGiatItemId = (
	skpd: SkpdParams,
	params: { id: number | string; id_sub_giat: number | string }
) => {
	const mergeNumber = getSubSkpdItemValue(skpd, { id: params.id, prefix: params.id_sub_giat });
	return uuidV7FromNumberId(mergeNumber);
};

export const generateRkaSubGiatAktifId = (
	skpd: SkpdParams,
	params: { id_sub_giat: number | string; tahun: number | string }
) => {
	const mergeNumber = getSubSkpdItemValue(skpd, { id: params.id_sub_giat, tahun: params.tahun });
	return uuidV7FromNumberId(mergeNumber);
};

export const generateRkaGiatId = (
	skpd: SkpdParams,
	params: { id_jadwal: number | string; id_giat: number | string; suffix?: number | string }
) => {
	const mergeNumber = getSubSkpdItemValue(skpd, {
		id: params.id_giat,
		prefix: params.id_jadwal,
		suffix: params.suffix
	});
	return uuidV7FromNumberId(mergeNumber);
};

export const generateRkaPendapatanId = (
	skpd: SkpdParams,
	params: { id_jadwal: number | string; id_pendapatan: number | string }
) => {
	const mergeNumber = getSubSkpdItemValue(skpd, {
		suffix: params.id_pendapatan,
		id: params.id_jadwal
	});
	return uuidV7FromNumberId(mergeNumber);
};

export const generateRkaSkpdId = (skpd: SkpdParams, params: { id_jadwal: number | string }) => {
	const mergeNumber = getSubSkpdItemValue(skpd, { id: params.id_jadwal });
	return uuidV7FromNumberId(mergeNumber);
};

export const generateIdDaerah = (...id: (number | string)[]) => {
	return uuidV7FromNumberId(id.join(''));
};

export const generateIdDaerahKabKota = (id?: number | string) => {
	const { id_prop: idProp, id_daerah } = getAppConfig();
	return uuidV7FromNumberId([idProp, id || id_daerah].join(''));
};

export const generateRkaSubGiatRinciId = (
	skpd: SkpdParams,
	params: { id_jadwal: number | string; id_rinci_sub_bl: number | string }
) => {
	const mergeNumber = getSubSkpdItemValue(skpd, {
		id: params.id_rinci_sub_bl,
		prefix: params.id_jadwal
	});
	return uuidV7FromNumberId(mergeNumber);
};
