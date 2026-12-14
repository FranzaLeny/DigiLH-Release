import { client, db } from '@electron/db/connection';
import { configTable } from '@electron/db/schema';
import { analyzeDatabase, vacuumDatabase } from '@electron/utils/db-maintenance';
import { inArray, sql } from 'drizzle-orm';

export type GetConfigParams = string | string[] | { key?: string; keys?: string[] };

export const getConfig = async (
	params: GetConfigParams
): Promise<{ value?: string | null; values?: Record<string, string | null> }> => {
	let keys: string[] = [];
	let isArrayCall = false;

	if (typeof params === 'string') {
		keys = [params];
	} else if (Array.isArray(params)) {
		keys = params;
		isArrayCall = true;
	} else if (params && typeof params === 'object') {
		if (params.keys && Array.isArray(params.keys)) {
			keys = params.keys;
			isArrayCall = true;
		} else if (params.key) {
			keys = [params.key];
		}
	}

	if (keys.length === 0) {
		return isArrayCall ? { values: {} } : { value: null };
	}

	const rows = await db
		.select({ key: configTable.key, value: configTable.value })
		.from(configTable)
		.where(inArray(configTable.key, keys))
		.all();

	const map: Record<string, string | null> = {};
	for (const k of keys) {
		map[k] = null;
	}
	for (const row of rows) {
		map[row.key] = row.value;
	}

	if (isArrayCall) {
		return { values: map, value: map[keys[0]] ?? null };
	}

	return { value: map[keys[0]] ?? null, values: map };
};

type SetConfigParams = { key: string; value: string } | string;

export const setConfig = async (params: SetConfigParams | SetConfigParams[], value?: string) => {
	let data: { key: string; value: string }[] = [];
	if (Array.isArray(params)) {
		data = params.map((item) => {
			if (typeof item === 'string') {
				return { key: item, value: value ?? '' };
			}
			return item;
		});
	} else {
		if (typeof params === 'string') {
			data = [{ key: params, value: value ?? '' }];
		} else {
			data = [params];
		}
	}

	const result = await db
		.insert(configTable)
		.values(data)
		.onConflictDoUpdate({
			target: configTable.key,
			set: {
				value: sql`excluded.${sql.raw(configTable.value.name)}`,
				updatedAt: sql`excluded.${sql.raw(configTable.updatedAt.name)}`
			}
		})
		.returning();

	return { result };
};

export const vacuumDb = async (params?: { full?: boolean }) => {
	await vacuumDatabase(client, params?.full ?? false);
	return { success: true };
};

export const optimizeDb = async () => {
	await analyzeDatabase(client);
	return { success: true };
};
