# Changelog

Seluruh perubahan penting pada ekosistem DigiLH dicatat di dokumen ini mengikuti format [Keep a Changelog](https://keepachangelog.com/id-ID/1.1.0/) dan [Semantic Versioning](https://semver.org/lang/id/).

## [v0.2.9] - 2027-01-01

Rilis v0.2.9 menghadirkan animasi perayaan Tahun Baru 2027 berbasis kembang api pada digilh-web yang tampil saat kunjungan pertama atau setelah login berhasil selama periode perayaan.

### Ditambahkan
- Menambahkan utilitas state dan batas periode untuk perayaan Tahun Baru 2027 pada digilh-web
- Menambahkan komponen kanvas kembang api berbasis WebGL dan Canvas 2D pada digilh-web
- Menambahkan dialog overlay perayaan Tahun Baru pada digilh-web

### Diubah
- Memperbarui versi aplikasi digilh-web dan root package.json

## [v0.2.8] - 2027-01-01

Rilis v0.2.8 pada aplikasi digilh-web menghadirkan pembaruan komponen tabel lokal dengan menghapus properti nowrap pada sel tabel, menambahkan kontainer overflow untuk tabel yang dapat diurutkan, serta memperbarui referensi impor terkait.

### Ditambahkan
- Menambahkan komponen lokal table pada digilh-web tanpa pembatasan whitespace-nowrap pada kepala dan sel tabel
- Menambahkan kontainer overflow horizontal pada komponen sortable table

### Diubah
- Memigrasikan seluruh referensi impor komponen tabel ke komponen lokal yang baru
- Memperbarui versi aplikasi digilh-web dan konfigurasi root

### Dihapus
- Menghapus komponen tabel shadcn yang lama

## [v0.2.7] - 2027-01-01

Rilis v0.2.7 menghadirkan pembersihan dan standardisasi komponen UI shadcn serta penambahan fitur salin Nota Dinas PD pada digilh-web, penataan ulang menu navigasi sidebar, perbaikan refetch otomatis prasyarat SKPD dan daftar penomoran, serta pembaruan dependensi dan versi pada digilh-web dan digilh-api.

### Ditambahkan
- Menambahkan komponen shadcn baru seperti accordion, alert-dialog, command, empty, item, kbd, progress, slider, toggle, dan toggle-group pada digilh-web
- Menambahkan wrapper eksternal button, combobox, select, dan sheet pada digilh-web untuk mempertahankan prop kustom
- Menambahkan fitur salin Nota Dinas PD beserta aksi salin di daftar dan preview pada digilh-web

### Diubah
- Meralat dan memigrasi import komponen UI serta migrasi Badge variant success ke default pada digilh-web
- Menata ulang menu navigasi sidebar menjadi grup Perencanaan & Keuangan, Layanan Publik & Lab, serta Persuratan

### Diperbaiki
- Memperbaiki refetch otomatis prasyarat SKPD dan daftar penomoran setelah mutasi atau salin tahun pada digilh-web

### Dihapus
- Menghapus form-alert.tsx dan search.tsx dari direktori komponen shadcn digilh-web

### Pemeliharaan
- Memperbarui versi dependensi dan versi aplikasi pada digilh-web dan digilh-api

## [v0.2.6] - 2027-01-01

Rilis v0.2.6 membawa peningkatan fitur pada pengelolaan form RAK perencanaan, penyelarasan struktur modular pada digilh-api dan digilh-web, serta penguatan stabilitas melalui penambahan error boundary dan unit testing.

### Ditambahkan
- Endpoint dan fitur ekspor Excel untuk form RAK perencanaan
- Error boundary dan halaman not-found pada digilh-web
- Unit test untuk utils dan RBAC menggunakan Bun
- Baseline dokumentasi OpenAPI untuk modul sipd-sync, surat-masuk, presensi, penomoran, dan layanan

### Diubah
- Penyelarasan struktur modular dan konsistensi penggunaan zod/mini di digilh-api
- Migrasi komponen Tabs ke Base UI yang lebih responsif
- Sentralisasi helper format angka dan data di shared utils
- Pemisahan file panjang menjadi modul-modul yang lebih terfokus
- Pembaruan versi aplikasi digilh-api dan digilh-web

### Diperbaiki
- Pembersihan kelas duplikat dengan mengaktifkan rule noDuplicateClasses
- Perbaikan kepatuhan rules pada rbac, query keys, dan struktur komponen
- Penyelesaian cakupan uji withZeroData pada form RAK
- Perbaikan spesifikasi izin akses pada endpoint sipd-sync keuangan

### Dihapus
- Komponen legacy tabs di digilh-web/src/shared/components/ui/shadcn/tabs.tsx

### Keamanan
- Pemberlakuan permission syncSipd: ['keuangan'] pada endpoint PATCH keuangan

### Pemeliharaan
- Pemecahan file integration test API menjadi sub-suite terisolasi

### Breaking Changes
- Endpoint PATCH /sipd-sync/keuangan/{dpa-register,rak,rak-skpd,spj} kini memerlukan permission syncSipd: ['keuangan'].
- Penghapusan komponen tabs lama; seluruh penggunaan harus bermigrasi ke @/shared/components/ui/tabs.

## [v0.2.5] - 2026-12-30

Rilis v0.2.5 menghapus fallback data TAPD dummy pada digilh-api dan memperkenalkan dialog konfirmasi TAPD default serta filter tahun jadwal TAPD pada digilh-web untuk meningkatkan akurasi pelaporan RKA.

### Ditambahkan
- Menambahkan dialog konfirmasi TAPD default dan hook terkait pada fitur laporan RKA digilh-web
- Menambahkan filter tahun jadwal TAPD pada form penugasan digilh-web

### Diubah
- Mengintegrasikan dialog konfirmasi TAPD pada halaman BL SKPD, BL Sub Giat, Pendapatan SKPD, Ringkasan SKPD, footer TTD, dan helper export Excel RKA

### Dihapus
- Menghapus fallback data TAPD dummy pada konstanta bersama laporan RKA digilh-api

### Pemeliharaan
- Melakukan pembaruan versi pada package.json root, digilh-api, dan digilh-web

## [v0.2.4] - 2026-12-26

Rilis v0.2.4 menghadirkan pembaruan besar pada digilh-api dan digilh-web yang mencakup pengelolaan jenis SKPD beserta validasi hierarkinya, pemisahan template Surat Tugas SRIKANDI serta penambahan ekspor Excel SPT dan SPD, penyederhanaan aksi perjalanan dinas dalam bentuk dropdown, optimasi indeks database log presensi, serta pemenuhan cakupan uji 100% pada API.

### Ditambahkan
- Menambahkan konfigurasi DOCS_BASE_URL pada index.js dan env.example digilh-api.
- Menambahkan validasi hierarki SKPD dan pembatasan kaitan Pegawai serta Perjalanan Dinas ke SKPD (PA) atau Sub SKPD (KPA).
- Menambahkan migrasi database untuk 3 indeks baru pada tabel dt_umum_presensi_log.
- Menambahkan template Surat Tugas SRIKANDI bupati dan dinas serta utilitas ekspor SPT/SPD format Excel.
- Menambahkan komponen dropdown Aksi pada halaman pratinjau Perjalanan Dinas.
- Menambahkan komponen dan pengelolaan jenis SKPD (PA, KPA, Unit Organisasi).

### Diubah
- Mengubah tata letak filter halaman Buku Agenda dari grid menjadi flex responsif.
- Memperbarui skrip setup database core dan seed dummy.

### Diperbaiki
- Memperbaiki test kop-surat dan melengkapi skenario pengujian skpd, pegawai, serta perjalanan-dinas hingga cakupan 100%.
- Memperbaiki perataan garis titik-titik pada baris Kepala di pratinjau SPD belakang.

### Pemeliharaan
- Memperbarui versi aplikasi digilh-api, digilh-web, dan package.json root ke v0.2.4.
- Memperbarui konfigurasi workspace dan settings VS Code.

### Breaking Changes
- Template digilh-web/public/template/spt-srikandi.docx digantikan oleh spt-srikandi-bupati.docx dan spt-srikandi-dinas.docx.
- Terdapat migrasi database baru (digilh-api/drizzle/0009_parallel_midnight.sql) yang perlu dijalankan pada environment produksi atau staging.
- Variabel environment opsional baru DOCS_BASE_URL pada digilh-api/.env.example.

## [v0.2.3] - 2026-12-24

Pembaruan v0.2.3 menghadirkan integrasi relasi Nota Dinas dengan Perjalanan Dinas, kategori surat keluar, RBAC jenis naskah dan dokumen publik, dukungan kop surat induk dan global, validasi prasyarat SKPD, serta berbagai perbaikan antarmuka pengguna pada digilh-api dan digilh-web.

### Ditambahkan
- Menambahkan relasi dua arah antara Nota Dinas Perjalanan Dinas dan Surat Perjalanan Dinas beserta integrasi agenda surat keluar.
- Menambahkan kolom kategori pada surat keluar beserta validasi penomoran dan RBAC jenis naskah.
- Menambahkan endpoint prasyarat SKPD dan dukungan filter kop surat untuk SKPD induk dan global.
- Menambahkan halaman terpisah dan intercept route untuk Jenis Naskah serta preview cetak tanpa nomor.

### Diubah
- Menyesuaikan kolom file tipe dan file ukuran pada layanan dokumen publik serta sinkronisasi RBAC.
- Memperbarui dummy staging data dan script seed agar sesuai dengan skema database terbaru.
- Memindahkan posisi nomor versi ke footer pada route yang dilindungi.

### Diperbaiki
- Memperbaiki validasi penghapusan jenis naskah aktif dan pengaktifan ulang penomoran yang terkunci.
- Memperbaiki tombol pembatalan pengajuan, redaksi catatan dasar peraturan, modal impersonate, dan reset field pegawai.
- Memperbaiki perlindungan flag default SKPD dan daftar model Gemini.

### Pemeliharaan
- Menyertakan migrasi database Drizzle dari 0005 hingga 0008.

## [v0.2.2] - 2026-12-23

Rilis ini memperkenalkan fitur filter SKPD berdasarkan relasi data (usedBy) di berbagai modul, memperketat validasi status Perjalanan Dinas, serta melakukan perbaikan UI/UX pada modul Nota Dinas PD dan laporan terkait.

### Ditambahkan
- digilh-api: Tambah parameter query usedBy pada endpoint GET /umum/skpd dan /umum/skpd/count
- digilh-web: Integrasi parameter filter usedBy pada halaman laporan dan daftar
- digilh-api: Dokumentasi OpenAPI dan integration test untuk fitur filter relasi SKPD

### Diubah
- digilh-api: Update versi aplikasi
- digilh-web: Update versi aplikasi
- digilh-web: Perbaikan antarmuka Nota Dinas PD termasuk FormTextareaField
- digilh-web: Penyesuaian tata letak grid filter dan posisi tombol aksi pada Rekapitulasi PD dan Buku Agenda
- digilh-web: Pemendekan label menu dan judul modul Nota Dinas PD

### Diperbaiki
- digilh-api: Validasi ketat status Perjalanan Dinas pada PerjalananDinasUpdateSchema
- digilh-web: Perbaikan penanganan null pada TagsField menjadi array kosong
- digilh-api: Menonaktifkan hono/logger saat aplikasi berjalan di mode test

### Pemeliharaan
- monorepo: Update versi root aplikasi

## [v0.2.1] - 2026-12-23

Rilis v0.2.1 menghadirkan modul Nota Dinas Perjalanan Dinas lengkap dengan integrasi AI Gemini dan preview cetak, alur pengajuan serta pembatalan nomor ST dan SPD, standarisasi key storage berbasis server action, pembaruan template cetak sesuai Perbup Lembata Nomor 42 Tahun 2025, serta isolasi variabel koneksi database dan konsolidasi perkakas pengembang ke root monorepo.

### Ditambahkan
- Modul Nota Dinas Perjalanan Dinas lengkap dengan pembuatan draf, saran AI Gemini, preview cetak, manajemen pelaksana/pengikut, registrasi penomoran, dan pembatalan (digilh-api, digilh-web).
- Endpoint dan antarmuka pengajuan (propose), pembatalan (cancel), serta penolakan (reject) nomor ST dan SPD secara terpisah (digilh-api, digilh-web).
- Dukungan entity pengaduan, logo, dokumen-publik, dan program pada modul sistem/storage berbasis server action (digilh-api, digilh-web).
- Tampilan versi aplikasi pada sidebar dan halaman login (digilh-web).

### Diubah
- Pembaruan template cetak dan aturan Perjalanan Dinas sesuai Perbup Lembata Nomor 42 Tahun 2025 (digilh-api, digilh-web).
- Standarisasi wildcard penomoran surat ({NO}, {KLASIFIKASI}, {KODE}, {SKPD}, {BULAN}, {TAHUN}) (digilh-api).
- Pembaruan status pembatalan registrasi ST dan SPD menjadi PENDING (digilh-api).
- Isolasi konfigurasi database runtime non-test (DATABASE_URL), pengujian (TEST_DATABASE_URL), dan Drizzle Kit (DRIZZLE_DATABASE_URL) (digilh-api).
- Pemindahan script seeding, generator OpenAPI, dan test coverage ke folder tools/ di root monorepo (digilh-api, digilh-sync, tools).

### Diperbaiki
- Perbaikan perhitungan item dan penjanaan perihal AI pada Nota Dinas PD (digilh-api, digilh-web).
- Pengosongan template, buku penomoran, dan reset tahun saat menyalin Perjalanan Dinas (digilh-web).
- Reset otomatis seluruh form ke kondisi kosong saat disimpan atau dibatalkan (digilh-web).
- Pencegahan duplikasi profil organisasi dengan singleton index (digilh-api).
- Penyelarasan data RAK, SPJ, dan RKA dengan sub kegiatan terpilih serta perbaikan laporan ringkasan SKPD (digilh-api).
- Standarisasi generator, validator, dan route regex ke UUIDv7 (digilh-api).

### Dihapus
- Penghapusan input sifat surat pada Nota Dinas PD (digilh-api, digilh-web).
- Penghapusan wrapper db pada digilh-api dan digilh-sync serta perintah script db/seed individual (digilh-api, digilh-sync).

### Pemeliharaan
- Pemberlakuan pengaman anti-production pada perkakas dev dan seeding (tools).

### Breaking Changes
- Drizzle Kit (bunx drizzle-kit) pada digilh-api kini membaca DRIZZLE_DATABASE_URL alih-alih DATABASE_URL.
- Perintah 'bun run db' dan 'bun run seed' di digilh-api serta 'npm run db' di digilh-sync telah dihapus; gunakan 'bun run db:setup --db="..."' atau script di root package.json.

## [v0.2.0] - 2026-12-18

Rilis v0.2.0 menghadirkan modul Surat Pengantar terpadu pada API dan Web, penambahan skrip seed dan backup data demo, serta peningkatan runner dev lokal dan perbaikan manajemen cache.

### Ditambahkan
- Modul Surat Pengantar beserta migrasi Drizzle pada digilh-api
- Dokumentasi API, skema OpenAPI, dan integration test untuk Surat Pengantar
- Skrip seed dan backup data dummy demo pada digilh-api
- Logging console.error pada routeErrorHandler khusus lingkungan Vercel preview
- Antarmuka lengkap Surat Pengantar dan penyesuaian cetak berbasis tema pada digilh-web
- Runner dev lokal terpadu berbasis Bun dan konfigurasi mprocs

### Diubah
- Pemisahan data mentah Surat Pengantar dengan relasi surat_keluar_id nullable dan guard NOT EXISTS
- Penyelarasan alur edit, register, revoke, dan delete baris Surat Keluar melalui Surat Pengantar
- Pembaruan invalidasi cache lintas modul saat aksi surat-pengantar, surat-keluar, lab-pengujian, perjalanan-dinas, dan surat-masuk
- Pembaruan dependensi dan skema Biome pada digilh-api dan digilh-web

### Diperbaiki
- Perbaikan invalidasi cache lintas modul pada digilh-web
- Perbaikan daftar paket yang berubah pada catatan rilis otomatis

### Dihapus
- Penghapusan QR code pada hasil cetak Surat Pengantar
- Penghapusan tab agenda duplikat pada antarmuka web

### Pemeliharaan
- Pembaruan versi pada digilh-api, digilh-web, dan root package.json

### Breaking Changes
- Baris Surat Keluar yang terhubung dengan Surat Pengantar dilindungi dari perubahan atau penghapusan langsung melalui endpoint surat-keluar (422 MANAGED_BY_SURAT_PENGANTAR).
- Penambahan tabel baru melalui migrasi skema database memerlukan eksekusi migrasi saat deployment.
