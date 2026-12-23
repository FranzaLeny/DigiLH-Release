# DigiLH — Paket Rilis Ekosistem Digitalisasi Tata Kelola Lingkungan Hidup

Repositori rilis bersih untuk ekosistem **DigiLH (Digitalisasi Integrasi Tata Kelola Lingkungan Hidup)** Kabupaten Lembata. Seluruh panduan instalasi, konfigurasi environment, database, pengembangan, build produksi, dan rilis disatukan di dokumen ini.

---

## Arsitektur Ekosistem

```mermaid
flowchart TD
    Infra["digilh-infra (Caddy Reverse Proxy)<br/>https://digilh.local | :5050 | :5151"]
    Web["digilh-web<br/>Next.js + Bun (Port 3000)"]
    Api["digilh-api<br/>Hono + Drizzle ORM (Port 5000)"]
    Db[("PostgreSQL 18<br/>digilh / digilh_test")]
    Mobile["digilh-mobile<br/>Flutter Android App (id.my.dlhlembata.digilh)"]
    Sync["digilh-sync<br/>Electron + SQLite (digilh_sync.db)"]
    Sipd["SIPD-RI & SIPD-Peta"]

    Infra --> Web
    Infra --> Api
    Web -- "REST" --> Api
    Api <--> Db
    Mobile -- "Better Auth (configId: digilh)" --> Api
    Sync -- "API Key Bridge" --> Api
    Sync --> Sipd
```

---

## Struktur Direktori Rilis

| Direktori | Peran | Stack Utama |
| --- | --- | --- |
| `digilh-api/` | Backend REST API, OpenAPI (`public/openapi.json`), Auth (Better Auth), & Drizzle ORM | Bun `1.4.5`, Hono, PostgreSQL `18`, Zod |
| `digilh-web/` | Portal Publik, Dashboard Admin, Persuratan, Presensi, Keuangan & Laboratorium | Bun `1.4.5`, Next.js `16`, React `19`, Tailwind CSS v4 |
| `digilh-mobile/` | Aplikasi Presensi Pegawai Android (Geofencing & Selfie Face Detection) | Flutter `stable`, Riverpod, GoRouter, Dio, SQLite |
| `digilh-sync/` | Aplikasi Desktop Scraper, Staging & Sinkronisasi SIPD-RI / SIPD-Peta | Electron, Vite, React `19`, Drizzle + SQLite |
| `digilh-infra/` | Konfigurasi reverse proxy lokal (`Caddyfile`), halaman `502.html`, & kontrol PostgreSQL portable (`postgres-ctl.ps1`) | Caddy `v2.10+`, PostgreSQL `18` |

---

## Fitur Aplikasi & Status Pengembangan

Status kesiapan fitur pada paket rilis ini:
- ✅ **Sudah Berjalan**: Terimplementasi penuh dan siap digunakan.
- ⏳ **Dalam Pengembangan / Parsial**: Baru tersedia di sebagian platform/layer (misal API sudah siap, antarmuka Web atau integrasi lanjutan masih dikembangkan).
- 📅 **Direncanakan**: Masuk rencana pengembangan berikutnya dan belum tersedia pada rilis ini.

### 1. Sistem, Keamanan & Identitas
Mengelola autentikasi terpadu (Better Auth), pembatasan percobaan login dengan timer cooldown, hak akses berbasis role (RBAC), penyimpanan objek Cloudflare R2/S3, serta manajemen perangkat.

| Fitur | API | Web | Mobile | Keterangan |
| --- | :---: | :---: | :---: | --- |
| Login, Logout, Refresh Sesi, Timer Rate Limit (`429`) & Lupa Kata Sandi | ✅ | ✅ | ✅ | Login NIP/email, timer hitung mundur saat `429`, dan reset OTP email |
| Wajib Ganti Password Default (`mustChangePassword`) | ✅ | ✅ | — | Deteksi otomatis password default & modal wajib ganti di Web |
| RBAC, Manajemen User & Penugasan Role | ✅ | ✅ | — | Kontrol akses per halaman dan aksi |
| Ubah Password, Ubah Email OTP, Sesi Aktif & Perangkat Tertaut | ✅ | ⏳ | ✅ | Mobile lengkap; halaman Web monitoring sesi perangkat (`/auth/session`) masih 📅 |
| Profil Organisasi, Sub-Unit OPD & Pencarian Global | ✅ | ✅ | ✅ | Command palette di Web (`sistem/search`); read-only profil di Mobile |
| Cloud Storage Presigned URL (Cloudflare R2 / S3) | ✅ | ✅ | ✅ | Unggah foto presensi, profil, berita, dan lampiran dokumen |

### 2. Administrasi Umum, Kepegawaian & Persuratan
Mengelola master kepegawaian, klasifikasi naskah dinas, kop surat multi-SKPD, penomoran surat otomatis, disposisi surat masuk, serta administrasi perjalanan dinas.

| Fitur | API | Web | Keterangan |
| --- | :---: | :---: | --- |
| Master Daerah Administrasi, SKPD, Pegawai & Pangkat/Golongan | ✅ | ✅ | Pengelolaan data pegawai, jabatan, golongan, dan unit kerja |
| Klasifikasi Surat, Kop Surat Multi-SKPD, Counter Penomoran & Jenis Naskah | ✅ | ✅ | Penomoran aman dari konflik konkurensi & salin konfigurasi tahun |
| Surat Keluar (Registrasi, Arsip, Pembatalan) & Buku Agenda Ekspor Excel | ✅ | ✅ | Mendukung tab Surat Keluar, SK, Perjalanan Dinas, dan LHU |
| Surat Masuk & Cetak Lembar Disposisi | ✅ | ✅ | Alur status `DRAFT` → `LOCKED` dengan nomor agenda otomatis |
| SPT & SPD Perjalanan Dinas, Generator `.docx` & Rekapitulasi Excel | ✅ | ✅ | Pembuatan ST SRIKANDI, Laporan PD (termasuk bantuan narasi AI), & rekap |
| Kwitansi Perjalanan Dinas & Cetak Tanda Terima Surat | 📅 | 📅 | Direncanakan untuk pengembangan lanjutan |
| Surat Pengantar (Permendagri No. 1 Tahun 2023), Tanda Terima & Buku Agenda | ✅ | ✅ | Bagian dari Surat Keluar (penomoran `SURAT-KELUAR`), cetak A4 Arial 12 pt & ekspor Excel |

### 3. Presensi & Geofencing Pegawai
Mendukung presensi harian berbasis lokasi GPS (geofencing), deteksi wajah saat selfie, pencegahan manipulasi jam perangkat, pengajuan izin/cuti, serta sinkronisasi offline di aplikasi Android.

| Fitur | API | Web | Mobile | Keterangan |
| --- | :---: | :---: | :---: | --- |
| Pengaturan Lokasi & Radius Geofencing Kantor | ✅ | ✅ | ✅ | Pemetaan area di Web dan validasi jarak GPS di Mobile |
| Pengaturan Jam Kerja, Toleransi & Kalender Hari Libur | ✅ | ✅ | ✅ | Mobile menyinkronkan jadwal & hari libur untuk mode offline |
| Presensi Masuk & Pulang Digital (Selfie, WFA & Face Detection) | ✅ | ✅ | ✅ | Validasi waktu server & antrean sinkronisasi SQLite saat offline |
| Pengajuan & Approval Absen (Sakit, Izin, Dinas Luar, Cuti) | ✅ | ✅ | ✅ | Pengajuan + unggah lampiran dari Mobile/Web, verifikasi di Web |
| Rekapitulasi & Laporan Presensi Harian/Bulanan (Ekspor Excel) | ✅ | ✅ | ✅ | Kalender bulanan pegawai di Mobile dan ekspor Excel di Web |
| Modul Manajemen Cuti Tahunan | 📅 | 📅 | 📅 | Direncanakan |

### 4. Perencanaan & Penganggaran (RKA / SIPD-RI)
Mengelola struktur rekening, tahapan, standar harga, sumber dana, penyusunan RKA sub kegiatan hingga rincian belanja, serta laporan konsolidasi RKA.

| Fitur | API | Web | Keterangan |
| --- | :---: | :---: | --- |
| Master Akun, Tahapan, Jadwal RKA, TAPD, Satuan, Standar Harga (SSH/SBU) & Sumber Dana | ✅ | ✅ | Data referensi terintegrasi untuk penyusunan anggaran |
| Pagu SKPD, RKA Sub Kegiatan, Rincian Belanja, Kelompok & Keterangan RKA | ✅ | ✅ | Pengisian koefisien, volume, dan rincian belanja |
| RKA Pendapatan & Laporan Konsolidasi + Ekspor Excel RKA (Web Worker) | ✅ | ✅ | Mendukung RKA Murni & Perubahan |
| RKA Kegiatan & RKA Pembiayaan | ⏳ | 📅 | Endpoint API sudah tersedia; antarmuka Web masih dalam tahap pengembangan |
| Master Nomenklatur Program/Kegiatan/Sub Kegiatan & Modul Renja | 📅 | 📅 | Direncanakan |

### 5. Keuangan & Pertanggungjawaban (RAK & SPJ / SIPD-Peta)
Mengelola Rencana Anggaran Kas (RAK) per sub kegiatan, laporan SPJ fungsional, serta pencatatan realisasi belanja.

| Fitur | API | Web | Keterangan |
| --- | :---: | :---: | --- |
| Rencana Anggaran Kas (RAK) & Ekspor Excel (Web Worker) | ✅ | ✅ | Alokasi anggaran kas per sub kegiatan & rekap belanja |
| Laporan SPJ Fungsional & Ekspor Excel | ✅ | ✅ | Rekapitulasi realisasi pertanggungjawaban |
| Register DPA (`dpa-register`) | ⏳ | 📅 | Endpoint API tersedia; antarmuka Web belum tersedia |
| Manajemen Bukti/Kwitansi Pengeluaran & Dokumen DPA | 📅 | 📅 | Direncanakan |

### 6. Layanan Publik, Pengaduan & Laboratorium Lingkungan
Menyediakan portal informasi publik, pelaporan pengaduan lingkungan dengan pin peta & QR pelacakan, serta layanan pengujian laboratorium lingkungan hingga cetak LHU.

| Fitur | API | Web | Keterangan |
| --- | :---: | :---: | --- |
| Berita, Layanan Publik, Dokumen Publik, FAQ, Program Kerja & Indikator Kinerja | ✅ | ✅ | Portal publik dan CMS dashboard admin |
| Pengaduan Masyarakat (Pin Peta, QR Tiket & Tindak Lanjut) | ✅ | ✅ | Pelacakan publik, pemindai QR, verifikasi, dan cetak bukti |
| Laboratorium Lingkungan (Parameter, Titik Pantau, Permohonan, Pengujian & LHU `.docx`) | ✅ | ✅ | Pengelolaan sampel uji hingga cetak otomatis `lhu-lab.docx` |

### 7. Aplikasi Desktop Sinkronisasi SIPD (`digilh-sync`)
Aplikasi desktop Electron untuk mengambil data dari SIPD-RI dan SIPD-Peta ke database staging lokal (`digilh_sync.db`) sebelum disinkronkan ke backend `digilh-api`.

| Modul / Fitur | Status | Keterangan |
| --- | :---: | --- |
| Bridge API (`sipd-sync`) & Autentikasi Perangkat API Key | ✅ | Endpoint penerima sinkronisasi di API & login modal di desktop |
| Auth & Session Manager SIPD-RI dan SIPD-Peta (termasuk Captcha Pre-Login) | ✅ | Pengelola sesi browser SIPD terintegrasi |
| Scraper & Staging SIPD-RI (Master, RKA Pendapatan, RKA Sub Kegiatan, Rincian Belanja) | ✅ | Tersimpan di SQLite lokal |
| Scraper & Staging Lanjutan (RKA Kegiatan/Pembiayaan/SKPD, Laporan RKA, & SIPD-Peta) | ⏳ | Sebagian modul masih dalam pengembangan |
| Comparator Engine, Push Sync Engine ke API, Audit Log & Diff Viewer UI | 📅 | Direncanakan untuk menyinkronkan staging lokal ke server utama |

### 8. Rencana Pengembangan Lintas Platform Lainnya
- Notifikasi real-time (SSE / WebSocket) pada `digilh-api` dan `digilh-web` — 📅 **Direncanakan**.
- Dasbor analitik interaktif pada `digilh-web` — 📅 **Direncanakan**.
- Tanda Tangan Elektronik (TTE / BSrE) dan dukungan PWA / offline caching Web — 📅 **Direncanakan**.

---

## Prasyarat

- **Wajib (API, Web & Database)**:
  - **Bun** `1.4.5` (untuk `digilh-api` dan `digilh-web`)
  - **PostgreSQL** `18` (PostgreSQL sistem atau binary portable pada `digilh-infra/postgres/`)
- **Opsional (Sesuai Modul yang Dijalankan)**:
  - **Caddy** `v2.10+` (`caddy` di Linux/macOS atau `digilh-infra/caddy.exe` di Windows) untuk menjalankan Web & API pada satu domain HTTPS lokal (`https://digilh.local`)
  - **Node.js** `22+` & **npm** (khusus `digilh-sync`)
  - **Flutter SDK** `stable` + **Java 21** + Android SDK (khusus `digilh-mobile`)

---

## Panduan Setup & Konfigurasi Awal

### 1. Pasang Dependensi

Pasang dependensi API (wajib):
```bash
bun install --cwd digilh-api
```

Pasang dependensi Web (wajib):
```bash
bun install --cwd digilh-web
```

Pasang dependensi Desktop Sync (opsional):
```bash
npm --prefix digilh-sync install
```

Pasang dependensi Mobile (opsional):
```bash
cd digilh-mobile && flutter pub get && cd ..
```

### 2. Konfigurasi Environment

1. **Backend API (`digilh-api/.env`)**:

   Salin template environment API:
   ```bash
   cp digilh-api/.env.example digilh-api/.env
   ```

   Generate nilai acak `BETTER_AUTH_SECRET`:
   ```bash
   openssl rand -hex 32
   ```

   Isi minimal variabel wajib di `digilh-api/.env`:
   - `PORT="5000"` dan `NODE_ENV="development"` (atau `"production"` saat rilis server).
   - `TRUSTED_ORIGINS` (contoh lokal: `"http://localhost:3000,http://localhost:5000"` atau `"https://digilh.local"`).
   - `DATABASE_URL` khusus untuk runtime server API (contoh lokal: `"postgresql://admin:admin@127.0.0.1:5432/digilh"`).
   - `BETTER_AUTH_SECRET` (hasil dari perintah di atas), `BETTER_AUTH_COOKIE_NAME`, dan `BETTER_AUTH_COOKIE_PREFIX`.
   - **Cloudflare R2 / S3 Storage** (`STORAGE_API_ENDPOINT`, `STORAGE_ACCESS_KEY_ID`, `STORAGE_SECRET_ACCESS_KEY`, `STORAGE_BUCKET`, `STORAGE_BASE_URL`) untuk unggah foto presensi, profil, berita, dan dokumen.
   - Opsional sesuai fitur: `RESEND_API_KEY`, `RESEND_SENDER_EMAIL`, `GEMINI_API_KEY`, dan `DEFAULT_USER_PASSWORD`.

2. **Portal Web (`digilh-web/.env.local`)**:

   Salin template environment Web:
   ```bash
   cp digilh-web/.env.example digilh-web/.env.local
   ```

   Atur `API_BASE_URL` (mengarah ke URL `digilh-api`), `BASE_URL`, `PRODUCTION_BASE_URL`, `BETTER_AUTH_COOKIE_NAME` (samakan dengan API), dan konfigurasi R2 (`STORAGE_*`).

   Jika memakai HTTPS lokal Caddy dan SSR mengalami error sertifikat lokal, tambahkan baris berikut ke `digilh-web/.env.local` (gunakan **forward slash `/`**):
   ```env
   NODE_EXTRA_CA_CERTS="C:/Users/<USER>/AppData/Roaming/Caddy/pki/authorities/local/root.crt"
   ```

3. **Desktop Sync (`digilh-sync/settings.json`)** *(opsional)*:

   Salin template pengaturan Desktop Sync lalu sesuaikan `api_backend_url` dan nama cookie sesi:
   ```bash
   cp digilh-sync/settings.example.json digilh-sync/settings.json
   ```

4. **Mobile (`digilh-mobile`)** *(opsional)*:
   - `API_URL` dan `BETTER_AUTH_URL` disuntikkan saat compile/run melalui `--dart-define` (jangan hardcode URL server ke kode sumber).

### 3. Nyalakan & Siapkan Database PostgreSQL

Nyalakan PostgreSQL portable di Windows (setelah mengekstrak binary PostgreSQL `18` ke `digilh-infra/postgres/`):
```powershell
.\digilh-infra\postgres-ctl.ps1 start
```

Atau nyalakan service PostgreSQL di Linux:
```bash
sudo systemctl start postgresql
```

Setelah PostgreSQL aktif, jalankan migrasi skema dan ekstensi dengan mengirimkan `--db` secara eksplisit (tidak membaca `.env`):
```bash
bun run --cwd digilh-api db:setup --db="postgresql://admin:admin@127.0.0.1:5432/digilh" --dbDefaultUrl="postgresql://admin:admin@127.0.0.1:5432/postgres"
```

*(Perintah bawaan Drizzle Kit menggunakan variabel khusus `DRIZZLE_DATABASE_URL`, contoh: `DRIZZLE_DATABASE_URL="postgresql://..." bunx --cwd digilh-api drizzle-kit migrate` atau `drizzle-kit studio`.)*

---

## Menjalankan Aplikasi

### Mode Development

Jalankan Backend API (port `5000`):
```bash
bun --cwd digilh-api run dev
```

Jalankan Portal Web (port `3000`):
```bash
bun --cwd digilh-web run dev
```

*(Opsional)* Jalankan Desktop Sync:
```bash
npm --prefix digilh-sync run dev
```

### Mode Production

1. **Build aplikasi**:

   Build API target Bun standalone:
   ```bash
   bun --cwd digilh-api run build:bun
   ```

   Atau build API target Vercel bundle:
   ```bash
   bun --cwd digilh-api run build:vercel
   ```

   Build Portal Web (Next.js production build):
   ```bash
   bun --cwd digilh-web run build
   ```

   *(Opsional)* Build bundle Desktop Sync (`dist/bundle/`):
   ```bash
   npm --prefix digilh-sync run build
   ```

   *(Opsional)* Build installer Windows Desktop Sync:
   ```bash
   npm --prefix digilh-sync run build:win
   ```

   *(Opsional)* Build Android APK (split per ABI):
   ```bash
   cd digilh-mobile && flutter build apk --release --split-per-abi --dart-define=API_URL=https://api.domain-anda.go.id --dart-define=BETTER_AUTH_URL=https://api.domain-anda.go.id/auth && cd ..
   ```

2. **Jalankan server production**:

   Jalankan server production API:
   ```bash
   bun --cwd digilh-api run start
   ```

   Jalankan server production Web:
   ```bash
   bun --cwd digilh-web run start
   ```

---

## Reverse Proxy Lokal (`digilh-infra`)

Jika ingin menjalankan API dan Web di balik satu domain HTTPS lokal (`https://digilh.local`):

1. Pasang Caddy (`v2.10+`) ke sistem atau letakkan `caddy.exe` di `digilh-infra/caddy.exe`.
2. Tambahkan dua entri berikut ke file `hosts` sistem:
   ```text
   127.0.0.1 digilh.local
   ```
   ```text
   127.0.0.1 api.digilh.local
   ```
3. Validasi konfigurasi `Caddyfile`:
   ```bash
   caddy validate --config digilh-infra/Caddyfile
   ```
4. Jalankan Caddy reverse proxy:
   ```bash
   caddy run --config digilh-infra/Caddyfile
   ```

Routing default pada `digilh-infra/Caddyfile`:
- `https://digilh.local` — meneruskan `/api/*` ke `127.0.0.1:5000` dan rute lainnya ke `localhost:3000`.
- `https://api.digilh.local`, `:5050`, dan `:5151` — meneruskan trafik langsung ke `127.0.0.1:5000`.

---

## Verifikasi & Workflow Rilis Otomatis

### Pemeriksaan Kualitas Kode

Check Biome & TypeScript API:
```bash
bun --cwd digilh-api run check
```

Check Biome & TypeScript Web:
```bash
bun --cwd digilh-web run check
```

Lint Desktop Sync:
```bash
npm --prefix digilh-sync run lint
```

Typecheck Desktop Sync:
```bash
npm --prefix digilh-sync run tsc:check
```

Analyze Mobile (Flutter):
```bash
cd digilh-mobile && flutter analyze && cd ..
```

Unit test Mobile (Flutter):
```bash
cd digilh-mobile && flutter test && cd ..
```

### GitHub Release Otomatis (`.github/workflows/release.yml`)
- Dipicu saat push tag `v*.*.*` atau manual via `workflow_dispatch`.
- Mengemas paket arsip bersih per aplikasi (`digilh-api-src-<tag>.zip`, `digilh-web-src-<tag>.zip`, `digilh-sync-src-<tag>.zip`, `digilh-infra-<tag>.zip`) tanpa menyertakan `README.md` root maupun `.github/`, serta mempertahankan/melampirkan aset `.apk` yang dirilis.
