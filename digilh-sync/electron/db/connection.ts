import path from 'node:path';

import { initDbPragmas } from '@electron/utils/db-maintenance';
import { createClient } from '@libsql/client';
import { getAppConfig } from '@shared/utils/app-config';
import { drizzle } from 'drizzle-orm/libsql';
import { app } from 'electron';

// Menentukan lokasi file database SQLite di komputer pengguna
// Saat dev & preview (!app.isPackaged): tersimpan di folder proyek utama
// Saat produksi terpaket (.exe installer): tersimpan di folder AppData/Application Support user
const isDevOrPreview = !app.isPackaged;

const dbPath = isDevOrPreview
	? path.join(process.cwd(), getAppConfig().db_file)
	: path.join(app.getPath('userData'), getAppConfig().db_file);

// Membuat client koneksi menggunakan @libsql/client (berbasis WebAssembly, bebas error biner C++)
export const client = createClient({ url: `file:${dbPath}` });

// Eksekusi konfigurasi PRAGMA optimal untuk performa dan memori SQLite
initDbPragmas(client);

// Ekspor instance database Drizzle untuk digunakan di file internal Electron Anda
export const db = drizzle(client);
