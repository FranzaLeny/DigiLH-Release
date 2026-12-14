import type { Client } from '@libsql/client';

import { sendProcess } from './logger';

/**
 * Configure recommended SQLite PRAGMAs for optimal memory usage and query speed.
 */
export const initDbPragmas = async (client: Client): Promise<void> => {
	try {
		// WAL mode for concurrency and lower lock contention
		await client.execute('PRAGMA journal_mode = WAL;');
		// Limit SQLite memory cache to ~8MB (negative value = KiB)
		await client.execute('PRAGMA cache_size = -8000;');
		// Keep temporary tables and indices in memory
		await client.execute('PRAGMA temp_store = MEMORY;');
		// Faster transactions in WAL mode
		await client.execute('PRAGMA synchronous = NORMAL;');
		// Incremental vacuum to avoid huge file bloat
		await client.execute('PRAGMA auto_vacuum = INCREMENTAL;');
	} catch (error) {
		console.warn('[DB] Failed to initialize PRAGMAs:', error);
	}
};

/**
 * Run incremental vacuum or full vacuum to reclaim unused disk space.
 */
export const vacuumDatabase = async (client: Client, full = false): Promise<void> => {
	sendProcess.start({ full }, 'vacuumDatabase');
	try {
		if (full) {
			await client.execute('VACUUM;');
		} else {
			await client.execute('PRAGMA incremental_vacuum;');
		}
		sendProcess.success('Database vacuum completed', 'vacuumDatabase');
	} catch (error) {
		sendProcess.error(error, 'vacuumDatabase');
	}
};

/**
 * Optimize SQLite query planner statistics.
 */
export const analyzeDatabase = async (client: Client): Promise<void> => {
	sendProcess.start({}, 'analyzeDatabase');
	try {
		await client.execute('PRAGMA optimize;');
		sendProcess.success('Database query planner optimized', 'analyzeDatabase');
	} catch (error) {
		sendProcess.error(error, 'analyzeDatabase');
	}
};
