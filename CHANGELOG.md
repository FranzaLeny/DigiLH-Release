# Changelog

Seluruh perubahan penting pada ekosistem DigiLH dicatat di dokumen ini mengikuti format [Keep a Changelog](https://keepachangelog.com/id-ID/1.1.0/) dan [Semantic Versioning](https://semver.org/lang/id/).

## [v0.2.0] - 2026-12-18

Rilis v0.2.0 menghadirkan modul Surat Pengantar terpadu pada API dan Web, penambahan skrip seed dan backup data demo, generator catatan rilis otomatis berbasis Gemini pada pipeline CI/CD, serta peningkatan runner dev lokal dan perbaikan manajemen cache.

### Ditambahkan
- Modul Surat Pengantar beserta migrasi Drizzle pada digilh-api
- Dokumentasi API, skema OpenAPI, dan integration test untuk Surat Pengantar
- Skrip seed dan backup data dummy demo pada digilh-api
- Logging console.error pada routeErrorHandler khusus lingkungan Vercel preview
- Antarmuka lengkap Surat Pengantar dan penyesuaian cetak berbasis tema pada digilh-web
- Skrip generator catatan rilis, judul, annotated tag, dan CHANGELOG otomatis berbasis Gemini
- Runner dev lokal terpadu berbasis Bun dan konfigurasi mprocs

### Diubah
- Pemisahan data mentah Surat Pengantar dengan relasi surat_keluar_id nullable dan guard NOT EXISTS
- Penyelarasan alur edit, register, revoke, dan delete baris Surat Keluar melalui Surat Pengantar
- Pembaruan invalidasi cache lintas modul saat aksi surat-pengantar, surat-keluar, lab-pengujian, perjalanan-dinas, dan surat-masuk
- Pembaruan alur pipeline rilis publik untuk menampilkan paket yang berubah dan meneruskan artifact catatan rilis
- Pembaruan dependensi dan skema Biome pada digilh-api dan digilh-web

### Diperbaiki
- Perbaikan invalidasi cache lintas modul pada digilh-web
- Perbaikan daftar paket yang berubah pada catatan rilis otomatis

### Dihapus
- Penghapusan QR code pada hasil cetak Surat Pengantar
- Penghapusan tab agenda duplikat pada antarmuka web

### Pemeliharaan
- Pembaruan versi pada digilh-api, digilh-web, dan root package.json
- Pembaruan dokumentasi aturan Git dan panduan rilis

### Breaking Changes
- Baris Surat Keluar yang terhubung dengan Surat Pengantar dilindungi dari perubahan atau penghapusan langsung melalui endpoint surat-keluar (422 MANAGED_BY_SURAT_PENGANTAR).
- Penambahan tabel baru melalui migrasi skema database memerlukan eksekusi migrasi saat deployment.
