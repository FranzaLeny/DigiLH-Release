import { existsSync } from 'node:fs';
import path from 'node:path';

import { setConfig } from '@electron/services/config';
import { getAppConfig } from '@shared/utils/app-config';
import { migrate } from 'drizzle-orm/libsql/migrator';
import { app } from 'electron';

import { db } from './connection';

export const runMigrations = async (): Promise<void> => {
	try {
		const candidateFolders = [
			path.join(process.resourcesPath, 'drizzle'),
			path.join(app.getAppPath(), 'drizzle'),
			path.join(process.cwd(), 'drizzle')
		];

		const migrationsFolder = candidateFolders.find((folder) =>
			existsSync(path.join(folder, 'meta', '_journal.json'))
		);

		if (migrationsFolder) {
			console.info('Menjalankan migrasi database dari:', migrationsFolder);
			await migrate(db, { migrationsFolder });
			console.info('Migrasi database berhasil diselesaikan.');
		} else {
			console.warn('Folder migrasi Drizzle tidak ditemukan di kandidat lokasi:', candidateFolders);
		}

		const { tahun, id_daerah } = getAppConfig();

		await setConfig([
			{ key: 'active_tahun', value: tahun?.toString() },
			{ key: 'id_daerah', value: id_daerah?.toString() }
		]);
	} catch (error) {
		console.error('Gagal menjalankan migrasi database:', error);
	}
};
