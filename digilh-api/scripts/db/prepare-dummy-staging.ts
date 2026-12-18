import { randomUUID } from 'node:crypto';

import { hashPassword } from 'better-auth/crypto';
import postgres from 'postgres';

const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) {
	console.error('ERROR: DATABASE_URL wajib disetel.');
	process.exit(1);
}

const parsedUrl = new URL(dbUrl);
const dbName = parsedUrl.pathname.replace(/^\//, '');
const allowForce = process.argv.includes('--force');

if (!allowForce && !/(dummy|prep|staging|test)/i.test(dbName)) {
	console.error(
		`ERROR: Database "${dbName}" bukan database persiapan/dummy. Gunakan nama DB mengandung dummy/prep/staging atau tambahkan --force.`
	);
	process.exit(1);
}

const sql = postgres(dbUrl, { max: 1 });

const main = async () => {
	console.info(`Memulai persiapan data dummy pada database: ${dbName}`);

	const passwordHash = await hashPassword('kata sandi');

	await sql.begin(async (tx) => {
		// 1. Kosongkan tabel sesi, token, rate limit, dan presensi log
		await tx`TRUNCATE TABLE dt_auth_session, dt_auth_verification, dt_auth_rate_limit, dt_auth_api_key, dt_umum_presensi_log CASCADE`;
		console.info('1. Tabel sesi/token/log dikosongkan.');

		// 2. Pilih jadwal RKA 2026 & 2027 (masing-masing 1 murni & 1 perubahan terakhir)
		const selectedJadwalRows = await tx<{ id: string; tahun: number; is_perubahan: number }[]>`
			WITH ranked AS (
				SELECT
					id,
					tahun,
					is_perubahan,
					ROW_NUMBER() OVER (
						PARTITION BY tahun, is_perubahan
						ORDER BY waktu_mulai DESC, created_at DESC
					) AS rn
				FROM dt_perencanaan_rka_jadwal
				WHERE tahun IN (2026, 2027)
			)
			SELECT id, tahun, is_perubahan
			FROM ranked
			WHERE rn = 1
			ORDER BY tahun, is_perubahan
		`;

		const selectedJadwalIds = selectedJadwalRows.map((r) => r.id);
		if (selectedJadwalIds.length === 0) {
			throw new Error('Tidak ditemukan jadwal RKA untuk tahun 2026/2027.');
		}
		console.info(`2. Jadwal terpilih (${selectedJadwalIds.length}):`, selectedJadwalRows);

		// 3. Pilih 5-10 sub kegiatan yang memiliki item belanja
		const selectedSubGiatRows = await tx<
			{ id: string; rka_giat_id: string; rka_skpd_id: string; jadwal_id: string }[]
		>`
			WITH counts AS (
				SELECT
					sg.id,
					sg.rka_giat_id,
					sg.rka_skpd_id,
					sg.jadwal_id,
					COUNT(r.id) AS rinci_cnt,
					ROW_NUMBER() OVER (
						PARTITION BY sg.jadwal_id
						ORDER BY COUNT(r.id) ASC, sg.id
					) AS rn
				FROM dt_perencanaan_rka_sub_giat sg
				JOIN dt_perencanaan_rka_sub_giat_rinci r ON r.rka_sub_giat_id = sg.id
				WHERE sg.jadwal_id = ANY(${selectedJadwalIds}::uuid[])
				GROUP BY sg.id, sg.rka_giat_id, sg.rka_skpd_id, sg.jadwal_id
				HAVING COUNT(r.id) BETWEEN 2 AND 15
			)
			SELECT id, rka_giat_id, rka_skpd_id, jadwal_id
			FROM counts
			WHERE rn <= 3
			ORDER BY jadwal_id, rn
			LIMIT 10
		`;

		// Fallback jika tidak ada yang 2..15 rinci, ambil minimal 5-10 sub kegiatan apa saja yang punya rinci
		const finalSubGiatRows =
			selectedSubGiatRows.length >= 5
				? selectedSubGiatRows
				: await tx<{ id: string; rka_giat_id: string; rka_skpd_id: string; jadwal_id: string }[]>`
					SELECT DISTINCT sg.id, sg.rka_giat_id, sg.rka_skpd_id, sg.jadwal_id
					FROM dt_perencanaan_rka_sub_giat sg
					JOIN dt_perencanaan_rka_sub_giat_rinci r ON r.rka_sub_giat_id = sg.id
					WHERE sg.jadwal_id = ANY(${selectedJadwalIds}::uuid[])
					LIMIT 10
				`;

		const selectedSubGiatIds = finalSubGiatRows.map((r) => r.id);
		const selectedGiatIds = [...new Set(finalSubGiatRows.map((r) => r.rka_giat_id))];
		const selectedRkaSkpdIds = [...new Set(finalSubGiatRows.map((r) => r.rka_skpd_id))];

		console.info(
			`3. Sub kegiatan RKA terpilih: ${selectedSubGiatIds.length} (Giat: ${selectedGiatIds.length}, RKA SKPD: ${selectedRkaSkpdIds.length}).`
		);

		// 4. Hapus rincian belanja & sub kegiatan di luar yang terpilih (pertahankan seluruh item belanja pada sub kegiatan terpilih)
		await tx`DELETE FROM dt_perencanaan_rka_sub_giat_rinci WHERE rka_sub_giat_id != ALL(${selectedSubGiatIds}::uuid[])`;
		await tx`
			DELETE FROM dt_perencanaan_rka_sub_giat_rinci_kel
			WHERE id NOT IN (SELECT DISTINCT kelompok_id FROM dt_perencanaan_rka_sub_giat_rinci WHERE kelompok_id IS NOT NULL)
		`;
		await tx`
			DELETE FROM dt_perencanaan_rka_sub_giat_rinci_ket
			WHERE id NOT IN (SELECT DISTINCT keterangan_id FROM dt_perencanaan_rka_sub_giat_rinci WHERE keterangan_id IS NOT NULL)
		`;
		await tx`DELETE FROM dt_perencanaan_rka_sub_giat_dana WHERE rka_sub_giat_id != ALL(${selectedSubGiatIds}::uuid[])`;
		await tx`DELETE FROM dt_perencanaan_rka_sub_giat_output WHERE rka_sub_giat_id != ALL(${selectedSubGiatIds}::uuid[])`;
		await tx`DELETE FROM dt_perencanaan_rka_sub_giat_lokasi WHERE rka_sub_giat_id != ALL(${selectedSubGiatIds}::uuid[])`;
		await tx`DELETE FROM dt_perencanaan_rka_sub_giat_label WHERE rka_sub_giat_id != ALL(${selectedSubGiatIds}::uuid[])`;
		await tx`DELETE FROM dt_perencanaan_rka_sub_giat_tag WHERE rka_sub_giat_id != ALL(${selectedSubGiatIds}::uuid[])`;
		await tx`DELETE FROM dt_perencanaan_rka_sub_giat WHERE id != ALL(${selectedSubGiatIds}::uuid[])`;

		await tx`DELETE FROM dt_perencanaan_rka_giat_capaian WHERE rka_giat_id != ALL(${selectedGiatIds}::uuid[])`;
		await tx`DELETE FROM dt_perencanaan_rka_giat_hasil WHERE rka_giat_id != ALL(${selectedGiatIds}::uuid[])`;
		await tx`DELETE FROM dt_perencanaan_rka_giat_output WHERE rka_giat_id != ALL(${selectedGiatIds}::uuid[])`;
		await tx`DELETE FROM dt_perencanaan_rka_kegiatan WHERE id != ALL(${selectedGiatIds}::uuid[])`;

		// 5. Pangkas pendapatan, pembiayaan, keuangan (maks 30 baris untuk 2026/2027 & jadwal terpilih)
		await tx`
			DELETE FROM dt_perencanaan_rka_pendapatan
			WHERE id NOT IN (
				SELECT id FROM dt_perencanaan_rka_pendapatan
				WHERE jadwal_id = ANY(${selectedJadwalIds}::uuid[]) AND tahun IN (2026, 2027)
				LIMIT 30
			)
		`;
		await tx`
			DELETE FROM dt_perencanaan_rka_pembiayaan
			WHERE id NOT IN (
				SELECT id FROM dt_perencanaan_rka_pembiayaan
				WHERE jadwal_id = ANY(${selectedJadwalIds}::uuid[]) AND tahun IN (2026, 2027)
				LIMIT 30
			)
		`;
		await tx`
			DELETE FROM dt_keuangan_dpa_register
			WHERE jadwal_id != ALL(${selectedJadwalIds}::uuid[])
		`;
		await tx`
			DELETE FROM dt_keuangan_rak_skpd
			WHERE jadwal_anggaran_id != ALL(${selectedJadwalIds}::uuid[])
		`;
		await tx`
			DELETE FROM dt_keuangan_rak
			WHERE id NOT IN (
				SELECT id FROM dt_keuangan_rak
				WHERE jadwal_anggaran_id = ANY(${selectedJadwalIds}::uuid[]) AND tahun IN (2026, 2027)
				LIMIT 30
			)
		`;
		await tx`
			DELETE FROM dt_keuangan_spj
			WHERE id NOT IN (
				SELECT id FROM dt_keuangan_spj
				WHERE tahun IN (2026, 2027)
				LIMIT 30
			)
		`;

		// Pertahankan rka_skpd yang direferensikan oleh sub_giat, pendapatan, atau pembiayaan
		await tx`
			DELETE FROM dt_perencanaan_rka_skpd_kepala
			WHERE rka_skpd_id NOT IN (
				SELECT id FROM dt_perencanaan_rka_skpd
				WHERE id = ANY(${selectedRkaSkpdIds}::uuid[])
					OR id IN (SELECT rka_skpd_id FROM dt_perencanaan_rka_pendapatan)
					OR id IN (SELECT rka_skpd_id FROM dt_perencanaan_rka_pembiayaan)
			)
		`;
		await tx`
			DELETE FROM dt_perencanaan_rka_skpd
			WHERE id != ALL(${selectedRkaSkpdIds}::uuid[])
				AND id NOT IN (SELECT rka_skpd_id FROM dt_perencanaan_rka_pendapatan)
				AND id NOT IN (SELECT rka_skpd_id FROM dt_perencanaan_rka_pembiayaan)
		`;

		// Hapus jadwal RKA selain yang terpilih (termasuk yang tidak lagi direferensikan)
		await tx`DELETE FROM dt_perencanaan_rka_jadwal WHERE id != ALL(${selectedJadwalIds}::uuid[])`;
		console.info('4. Data RKA & Keuangan dipangkas sesuai jadwal terpilih.');

		// 6. Ubah HANYA volume pada dt_perencanaan_rka_sub_giat_rinci (nama item & id tetap!)
		const rinciItems = await tx<
			{
				id: string;
				sat_1: string | null;
				harga_satuan: number;
				harga_satuan_murni: number;
				pajak: number | null;
				pajak_murni: number | null;
				is_perubahan: number;
			}[]
		>`
			SELECT
				r.id,
				r.sat_1,
				r.harga_satuan,
				r.harga_satuan_murni,
				r.pajak,
				r.pajak_murni,
				j.is_perubahan
			FROM dt_perencanaan_rka_sub_giat_rinci r
			JOIN dt_perencanaan_rka_sub_giat sg ON sg.id = r.rka_sub_giat_id
			JOIN dt_perencanaan_rka_jadwal j ON j.id = sg.jadwal_id
			ORDER BY r.id
		`;

		for (let i = 0; i < rinciItems.length; i++) {
			const item = rinciItems[i];
			const newVol = ((i % 5) + 1) * 2; // 2, 4, 6, 8, 10
			const sat = item.sat_1 || 'Unit';
			const pajakRate = Number(item.pajak || 0) / 100;
			const newTotal = Math.round(newVol * Number(item.harga_satuan || 0) * (1 + pajakRate));
			const newKoef = `${newVol} ${sat}`;

			if (item.is_perubahan === 1) {
				// Jadwal perubahan: ubah volume saja, jangan ubah volume_murni!
				await tx`
					UPDATE dt_perencanaan_rka_sub_giat_rinci
					SET
						volume = ${newVol},
						vol_1 = ${newVol},
						vol_2 = 1,
						vol_3 = 1,
						vol_4 = 1,
						koefisien = ${newKoef},
						total_harga = ${newTotal}
					WHERE id = ${item.id}::uuid
				`;
			} else {
				// Jadwal murni: ubah volume & volume_murni secara konsisten
				const pajakMurniRate = Number(item.pajak_murni || 0) / 100;
				const newTotalMurni = Math.round(
					newVol * Number(item.harga_satuan_murni || item.harga_satuan || 0) * (1 + pajakMurniRate)
				);
				await tx`
					UPDATE dt_perencanaan_rka_sub_giat_rinci
					SET
						volume = ${newVol},
						volume_murni = ${newVol},
						vol_1 = ${newVol},
						vol_2 = 1,
						vol_3 = 1,
						vol_4 = 1,
						koefisien = ${newKoef},
						koefisien_murni = ${newKoef},
						total_harga = ${newTotal},
						total_harga_murni = ${newTotalMurni}
					WHERE id = ${item.id}::uuid
				`;
			}
		}
		console.info(`5. Volume belanja diperbarui pada ${rinciItems.length} item (nama & id tetap).`);

		// 7. Pangkas akun & standar harga (isi tetap, kurangi jumlah sesuai referensi)
		await tx`
			CREATE TEMP TABLE tmp_kept_akun AS
			WITH RECURSIVE akun_tree AS (
				SELECT id, parent_id FROM dt_perencanaan_akun
				WHERE id IN (
					SELECT DISTINCT akun_id FROM dt_perencanaan_rka_sub_giat_rinci WHERE akun_id IS NOT NULL
					UNION
					SELECT DISTINCT akun_id FROM dt_perencanaan_rka_pendapatan WHERE akun_id IS NOT NULL
					UNION
					SELECT DISTINCT akun_id FROM dt_perencanaan_rka_pembiayaan WHERE akun_id IS NOT NULL
					UNION
					SELECT DISTINCT akun_id FROM dt_keuangan_rak WHERE akun_id IS NOT NULL
				)
				UNION
				SELECT p.id, p.parent_id
				FROM dt_perencanaan_akun p
				JOIN akun_tree c ON c.parent_id = p.id
			)
			SELECT DISTINCT id FROM akun_tree
		`;
		await tx`
			CREATE TEMP TABLE tmp_kept_sh AS
			SELECT DISTINCT id FROM dt_perencanaan_standar_harga
			WHERE id IN (
				SELECT DISTINCT standar_harga_id
				FROM dt_perencanaan_rka_sub_giat_rinci
				WHERE standar_harga_id IS NOT NULL
			)
			UNION
			(
				SELECT id FROM dt_perencanaan_standar_harga
				WHERE tahun IN (2026, 2027)
				LIMIT 15
			)
		`;

		await tx`
			DELETE FROM dt_perencanaan_standar_harga_akun
			WHERE standar_harga_id NOT IN (SELECT id FROM tmp_kept_sh)
				OR akun_id NOT IN (SELECT id FROM tmp_kept_akun)
		`;
		await tx`DELETE FROM dt_perencanaan_standar_harga WHERE id NOT IN (SELECT id FROM tmp_kept_sh)`;
		await tx`
			DELETE FROM dt_perencanaan_akun_tahun
			WHERE tahun NOT IN (2026, 2027)
				OR akun_id NOT IN (SELECT id FROM tmp_kept_akun)
		`;
		await tx`DELETE FROM dt_perencanaan_akun WHERE id NOT IN (SELECT id FROM tmp_kept_akun)`;
		console.info('6. Akun & Standar Harga dipangkas sesuai referensi aktif tanpa mengubah isi.');

		// 8. Pangkas sumber dana, daerah, klasifikasi, surat, presensi
		await tx`
			DELETE FROM dt_perencanaan_sumber_dana_tahun
			WHERE tahun NOT IN (2026, 2027)
				OR sumber_dana_id NOT IN (
					SELECT DISTINCT sumber_dana_id FROM dt_perencanaan_rka_sub_giat_dana WHERE sumber_dana_id IS NOT NULL
					UNION
					(SELECT id FROM dt_perencanaan_sumber_dana LIMIT 15)
				)
		`;
		await tx`
			DELETE FROM dt_perencanaan_sumber_dana
			WHERE id NOT IN (
				SELECT DISTINCT sumber_dana_id FROM dt_perencanaan_rka_sub_giat_dana WHERE sumber_dana_id IS NOT NULL
				UNION
				(SELECT id FROM dt_perencanaan_sumber_dana LIMIT 15)
			)
		`;
		await tx`
			DELETE FROM dt_umum_surat_perjalanan_dinas
			WHERE id NOT IN (
				SELECT id FROM dt_umum_surat_perjalanan_dinas
				WHERE tahun IN (2026, 2027)
				LIMIT 15
			)
		`;
		await tx`
			DELETE FROM dt_umum_surat_klasifikasi
			WHERE id NOT IN (
				SELECT DISTINCT klasifikasi_id FROM dt_umum_surat_keluar WHERE klasifikasi_id IS NOT NULL
				UNION
				SELECT DISTINCT klasifikasi_id FROM dt_layanan_lab_pengujian WHERE klasifikasi_id IS NOT NULL
				UNION
				SELECT DISTINCT klasifikasi_id FROM dt_umum_surat_perjalanan_dinas WHERE klasifikasi_id IS NOT NULL
				UNION
				SELECT DISTINCT spd_klasifikasi_id FROM dt_umum_surat_perjalanan_dinas WHERE spd_klasifikasi_id IS NOT NULL
				UNION
				(SELECT id FROM dt_umum_surat_klasifikasi LIMIT 20)
			)
		`;
		await tx`
			DELETE FROM dt_umum_presensi_absen
			WHERE id NOT IN (SELECT id FROM dt_umum_presensi_absen LIMIT 25)
		`;
		await tx`
			CREATE TEMP TABLE tmp_kept_daerah AS
			WITH RECURSIVE daerah_tree AS (
				SELECT id, prop_id, kab_kota_id, camat_id, lurah_id
				FROM dt_umum_daerah
				WHERE id IN (
					SELECT DISTINCT daerah_id FROM dt_perencanaan_rka_sub_giat
					UNION SELECT DISTINCT daerah_id FROM dt_perencanaan_rka_skpd
					UNION SELECT DISTINCT daerah_id FROM dt_perencanaan_rka_pendapatan
					UNION SELECT DISTINCT daerah_id FROM dt_perencanaan_rka_pembiayaan
					UNION SELECT DISTINCT daerah_id FROM dt_keuangan_dpa_register
					UNION SELECT DISTINCT id_daerah FROM dt_keuangan_rak
					UNION SELECT DISTINCT daerah_id FROM dt_keuangan_rak_skpd
					UNION SELECT DISTINCT kab_kota_id FROM dt_perencanaan_rka_sub_giat_lokasi WHERE kab_kota_id IS NOT NULL
					UNION SELECT DISTINCT camat_id FROM dt_perencanaan_rka_sub_giat_lokasi WHERE camat_id IS NOT NULL
					UNION SELECT DISTINCT lurah_id FROM dt_perencanaan_rka_sub_giat_lokasi WHERE lurah_id IS NOT NULL
					UNION (SELECT id FROM dt_umum_daerah WHERE level <= 2 LIMIT 15)
				)
				UNION
				SELECT p.id, p.prop_id, p.kab_kota_id, p.camat_id, p.lurah_id
				FROM dt_umum_daerah p
				JOIN daerah_tree c ON p.id IN (c.prop_id, c.kab_kota_id, c.camat_id, c.lurah_id)
			)
			SELECT DISTINCT id FROM daerah_tree
		`;
		await tx`CREATE INDEX ON tmp_kept_daerah (id)`;
		await tx`SET LOCAL session_replication_role = 'replica'`;
		await tx`
			DELETE FROM dt_umum_daerah d
			WHERE NOT EXISTS (SELECT 1 FROM tmp_kept_daerah k WHERE k.id = d.id)
		`;
		await tx`SET LOCAL session_replication_role = 'origin'`;
		console.info('7. Tabel referensi & transaksi lainnya dipangkas ke 10-50 baris.');

		// 9. Fallback seeding minimal 5 baris untuk tabel yang kosong / < 5 baris
		const [{ id: adminUserId }] = await tx<{ id: string }[]>`
			SELECT id FROM dt_auth_user ORDER BY created_at ASC LIMIT 1
		`;
		const skpdSample = await tx<{ id: string; nama: string; kode: string }[]>`
			SELECT id, nama, kode FROM dt_umum_skpd ORDER BY kode ASC LIMIT 5
		`;
		const primarySkpd = skpdSample[0];
		const daerahSample = await tx<{ id: string }[]>`SELECT id FROM dt_umum_daerah LIMIT 1`;
		const primaryDaerahId = daerahSample[0]?.id;

		// 9a. dt_keuangan_dpa_register (0 -> min 5)
		const [{ cnt: dpaCnt }] = await tx<
			{ cnt: number }[]
		>`SELECT COUNT(*)::int AS cnt FROM dt_keuangan_dpa_register`;
		if (dpaCnt < 5 && primaryDaerahId) {
			for (let i = dpaCnt; i < 5; i++) {
				const skpdRow = skpdSample[i % skpdSample.length];
				const jadwalRow = selectedJadwalRows[i % selectedJadwalRows.length];
				const exists = await tx`
					SELECT 1 FROM dt_keuangan_dpa_register
					WHERE skpd_id = ${skpdRow.id}::uuid AND jadwal_id = ${jadwalRow.id}::uuid
				`;
				if (exists.length === 0) {
					await tx`
						INSERT INTO dt_keuangan_dpa_register (id, jadwal_id, skpd_id, daerah_id, nomor_dpa, created_by, updated_by)
						VALUES (${randomUUID()}::uuid, ${jadwalRow.id}::uuid, ${skpdRow.id}::uuid, ${primaryDaerahId}::uuid, ${`DPA/A.1/00${i + 1}/2026`}, ${adminUserId}::uuid, ${adminUserId}::uuid)
					`;
				}
			}
		}

		// 9b. dt_keuangan_rak_skpd (0 -> min 5)
		const [{ cnt: rakSkpdCnt }] = await tx<
			{ cnt: number }[]
		>`SELECT COUNT(*)::int AS cnt FROM dt_keuangan_rak_skpd`;
		if (rakSkpdCnt < 5 && primaryDaerahId) {
			const statuses = [0, 10, 200, 10, 200];
			for (let i = rakSkpdCnt; i < 5; i++) {
				const skpdRow = skpdSample[i % skpdSample.length];
				const jadwalRow = selectedJadwalRows[i % selectedJadwalRows.length];
				const exists = await tx`
					SELECT 1 FROM dt_keuangan_rak_skpd
					WHERE skpd_id = ${skpdRow.id}::uuid AND jadwal_anggaran_id = ${jadwalRow.id}::uuid
				`;
				if (exists.length === 0) {
					await tx`
						INSERT INTO dt_keuangan_rak_skpd (id, daerah_id, skpd_id, jadwal_anggaran_id, kode_skpd, nama_skpd, nilai, nilai_rak, status, tahun, created_by, updated_by)
						VALUES (${randomUUID()}::uuid, ${primaryDaerahId}::uuid, ${skpdRow.id}::uuid, ${jadwalRow.id}::uuid, ${skpdRow.kode}, ${skpdRow.nama}, ${100000000 * (i + 1)}, ${100000000 * (i + 1)}, ${statuses[i]}, ${jadwalRow.tahun}, ${adminUserId}::uuid, ${adminUserId}::uuid)
					`;
				}
			}
		}

		// 9c. dt_layanan_pengaduan (< 5 -> min 5 dengan variasi status)
		const [{ cnt: pengaduanCnt }] = await tx<
			{ cnt: number }[]
		>`SELECT COUNT(*)::int AS cnt FROM dt_layanan_pengaduan`;
		if (pengaduanCnt < 5) {
			const statuses = [0, 10, 20, 200, 400];
			for (let i = pengaduanCnt; i < 5; i++) {
				await tx`
					INSERT INTO dt_layanan_pengaduan (
						id, status, nama_pelapor, email_pelapor, telepon_pelapor, alamat_pelapor,
						desa_pelapor, kecamatan_pelapor, kabupaten_pelapor, provinsi_pelapor,
						media_lingkungan, lokasi, waktu_kejadian, tanggal_kejadian, dampak,
						latitude, longitude, created_by, updated_by
					) VALUES (
						${randomUUID()}::uuid, ${statuses[i]}, ${`Pelapor Demo ${i + 1}`}, ${`pelapor${i + 1}@demo.test`},
						${`08120000000${i + 1}`}, ${`Jl. Demo Pengaduan No. ${i + 1}`},
						'Desa Demo', 'Kecamatan Demo', 'Kabupaten Demo', 'Provinsi Demo',
						${i % 2 === 0 ? 'AIR' : 'UDARA'}, ${`Lokasi Kejadian Demo ${i + 1}`},
						'09:00:00', ${i % 2 === 0 ? '2026-03-10' : '2027-01-15'},
						${`Dampak simulasi kondisi status ${statuses[i]}`},
						'-8.3925', '123.4139', ${adminUserId}::uuid, ${adminUserId}::uuid
					)
				`;
			}
		}

		// 9d. dt_layanan_lab_permohonan (0 -> min 5) & dt_layanan_lab_permohonan_parameter
		const [{ cnt: labPermCnt }] = await tx<
			{ cnt: number }[]
		>`SELECT COUNT(*)::int AS cnt FROM dt_layanan_lab_permohonan`;
		if (labPermCnt < 5) {
			const labParams = await tx<
				{ id: string; metode_id: string; nama_parameter: string; satuan: string; nama_metode: string }[]
			>`
				SELECT p.id, m.id AS metode_id, p.nama_parameter, p.satuan, m.nama_metode
				FROM dt_layanan_lab_parameter p
				JOIN dt_layanan_lab_metode_parameter m ON m.parameter_id = p.id
				LIMIT 5
			`;
			const permStatuses = [0, 10, 20, 200, 400];
			for (let i = labPermCnt; i < 5; i++) {
				const permId = randomUUID();
				const tahun = i % 2 === 0 ? 2026 : 2027;
				await tx`
					INSERT INTO dt_layanan_lab_permohonan (
						id, nomor, jenis, tahun, tanggal, nama_pemohon, kontak_pemohon, alamat_pemohon,
						nama_lokasi, lokasi_alamat, latitude, longitude, total_biaya, status, created_by, updated_by
					) VALUES (
						${permId}::uuid, ${i + 1}, ${i % 2 === 0 ? 'AIR_LIMBAH' : 'AIR_SUNGAI'}, ${tahun}, ${`${tahun}-04-0${i + 1}`},
						${`Pemohon Lab Demo ${i + 1}`}, ${`08120000100${i + 1}`}, ${`Jl. Demo Lab No. ${i + 1}`},
						${`Titik Uji Demo ${i + 1}`}, ${`Lokasi Demo ${i + 1}`},
						'-8.39250000', '123.41390000', '150000.00', ${permStatuses[i]}, ${adminUserId}::uuid, ${adminUserId}::uuid
					)
				`;
				if (labParams.length > 0) {
					const param = labParams[i % labParams.length];
					await tx`
						INSERT INTO dt_layanan_lab_permohonan_parameter (
							id, permohonan_id, parameter_id, metode_id, nama_parameter, satuan, metode, biaya, created_by, updated_by
						) VALUES (
							${randomUUID()}::uuid, ${permId}::uuid, ${param.id}::uuid, ${param.metode_id}::uuid,
							${param.nama_parameter}, ${param.satuan}, ${param.nama_metode}, '150000.00',
							${adminUserId}::uuid, ${adminUserId}::uuid
						)
					`;
				}
			}
		}

		// 9e. dt_umum_surat_masuk (< 5 -> min 5)
		const penomoranSample = await tx<{ id: string }[]>`SELECT id FROM dt_umum_penomoran LIMIT 1`;
		const primaryPenomoranId = penomoranSample[0]?.id;
		const [{ cnt: smCnt }] = await tx<
			{ cnt: number }[]
		>`SELECT COUNT(*)::int AS cnt FROM dt_umum_surat_masuk`;
		if (smCnt < 5 && primarySkpd && primaryPenomoranId) {
			for (let i = smCnt; i < 5; i++) {
				const tahun = i % 2 === 0 ? 2026 : 2027;
				await tx`
					INSERT INTO dt_umum_surat_masuk (
						id, skpd_id, nama_skpd, penomoran_id, tahun, no_urut, pengirim,
						tanggal_surat, no_surat, perihal, sifat, tanggal_terima,
						nama_penerima, nip_penerima, status, created_by, updated_by
					) VALUES (
						${randomUUID()}::uuid, ${primarySkpd.id}::uuid, ${primarySkpd.nama}, ${primaryPenomoranId}::uuid,
						${tahun}, ${i + 1}, ${`Instansi Pengirim Demo ${i + 1}`},
						${`${tahun}-02-0${i + 1}`}, ${`SM/00${i + 1}/${tahun}`}, ${`Perihal Surat Masuk Demo ${i + 1}`},
						${i % 2 === 0 ? 'BIASA' : 'PENTING'}, ${`${tahun}-02-0${i + 2}`},
						${`Pegawai Demo 0${i + 1}`}, ${`19900101202001100${i + 1}`}, ${i % 2 === 0 ? 200 : 0},
						${adminUserId}::uuid, ${adminUserId}::uuid
					)
				`;
			}
		}

		// 9f. dt_umum_surat_keluar (< 5 -> min 5)
		const [{ cnt: skCnt }] = await tx<
			{ cnt: number }[]
		>`SELECT COUNT(*)::int AS cnt FROM dt_umum_surat_keluar`;
		if (skCnt < 5 && primarySkpd && primaryPenomoranId) {
			const klasSample = await tx<{ id: string }[]>`SELECT id FROM dt_umum_surat_klasifikasi LIMIT 1`;
			if (klasSample[0]?.id) {
				for (let i = skCnt; i < 5; i++) {
					const tahun = i % 2 === 0 ? 2026 : 2027;
					await tx`
						INSERT INTO dt_umum_surat_keluar (
							id, skpd_id, penomoran_id, klasifikasi_id, nama_skpd, tanggal, no_urut,
							tujuan, tembusan, perihal, isi_ringkas, sifat, tahun, status, created_by, updated_by
						) VALUES (
							${randomUUID()}::uuid, ${primarySkpd.id}::uuid, ${primaryPenomoranId}::uuid, ${klasSample[0].id}::uuid,
							${primarySkpd.nama}, ${`${tahun}-03-0${i + 1}`}, ${i + 1},
							${[`Tujuan Demo ${i + 1}`]}, ${[`Tembusan Demo ${i + 1}`]},
							${`Perihal Surat Keluar Demo ${i + 1}`}, ${`Ringkasan isi surat keluar demo ${i + 1}.`},
							${i % 2 === 0 ? 'BIASA' : 'PENTING'}, ${tahun}, ${i % 2 === 0 ? 200 : 0},
							${adminUserId}::uuid, ${adminUserId}::uuid
						)
					`;
				}
			}
		}

		console.info('8. Fallback seeding minimal 5 baris selesai.');

		// 10. Anonimisasi User & Password seragam = "kata sandi"
		const users = await tx<{ id: string; role: string | null }[]>`
			SELECT id, role FROM dt_auth_user ORDER BY created_at ASC
		`;
		for (let i = 0; i < users.length; i++) {
			const idx = String(i + 1).padStart(2, '0');
			const u = users[i];
			const uname = `user${idx}`;
			await tx`
				UPDATE dt_auth_user
				SET
					name = ${`User Demo ${idx}`},
					username = ${uname},
					display_username = ${`User Demo ${idx}`},
					email = ${`${uname}@demo.digilh.local`},
					must_change_password = false,
					updated_at = NOW()
				WHERE id = ${u.id}::uuid
			`;
		}
		await tx`
			UPDATE dt_auth_account
			SET password = ${passwordHash}, updated_at = NOW()
			WHERE provider_id = 'credential'
		`;
		console.info(`9. ${users.length} user dianonimkan & password diseragamkan ("kata sandi").`);

		// 11. Anonimisasi Sistem Organisasi untuk Home Page (Demo DigiLH / Demo Organisasi / Demo Bidang)
		await tx`
			UPDATE dt_sistem_organisasi
			SET
				nama = 'Demo DigiLH',
				singkatan = 'DIGILH',
				deskripsi = 'Platform demo terintegrasi untuk pengelolaan layanan, perencanaan, keuangan, dan administrasi perkantoran.',
				visi = 'Mewujudkan tata kelola digital yang transparan, efektif, dan akuntabel (Data Demo).',
				misi = ${JSON.stringify([
					'Menyediakan layanan publik digital yang cepat dan terukur.',
					'Meningkatkan integrasi perencanaan dan pelaporan keuangan.',
					'Mendukung administrasi kepegawaian dan persuratan secara elektronik.'
				])}::jsonb,
				pengumuman = 'Lingkungan Demo/Staging DigiLH — seluruh data bersifat simulasi.',
				alamat_jalan = 'Jl. Demo Utama No. 01',
				desa_kel = 'Kelurahan Demo',
				kecamatan = 'Kecamatan Demo',
				kabupaten_kota = 'Kota Demo',
				provinsi = 'Provinsi Demo',
				kode_pos = '00000',
				notelp = '(000) 000-0000',
				whatsapp = '6280000000000',
				email = 'info@demo.digilh.local',
				hero_title = 'Selamat Datang di Portal Demo DigiLH',
				hero_deskripsi = 'Sistem informasi layanan publik dan tata kelola pemerintahan berbasis digital (Mode Demo).',
				facebook_url = 'https://example.test/facebook',
				instagram_url = 'https://example.test/instagram',
				youtube_url = 'https://example.test/youtube',
				twitter_url = 'https://example.test/twitter'
		`;
		const subOrgs = await tx<
			{ id: string }[]
		>`SELECT id FROM dt_sistem_sub_organisasi ORDER BY urutan ASC, id ASC`;
		for (let i = 0; i < subOrgs.length; i++) {
			const idx = String(i + 1).padStart(2, '0');
			await tx`
				UPDATE dt_sistem_sub_organisasi
				SET
					nama = ${`Demo Bidang ${idx}`},
					tugas = ${`Melaksanakan tugas demo dan koordinasi operasional pada Demo Bidang ${idx}.`},
					fungsi = ${JSON.stringify([
						`Perencanaan program kerja Demo Bidang ${idx}`,
						`Pelaksanaan layanan dan monitoring Demo Bidang ${idx}`
					])}::jsonb,
					nama_kepala = ${`Kepala Bidang Demo ${idx}`}
				WHERE id = ${subOrgs[i].id}::uuid
			`;
		}
		console.info('10. Sistem Organisasi & Sub Organisasi diubah menjadi data demo umum.');

		// 12. Anonimisasi Pegawai & kolom pegawai terdenormalisasi (OPD/SKPD TETAP SAMA PERSIS!)
		const pegawais = await tx<{ id: string }[]>`SELECT id FROM dt_umum_pegawai ORDER BY id ASC`;
		for (let i = 0; i < pegawais.length; i++) {
			const idx = String(i + 1).padStart(2, '0');
			const dummyNip = `1990010120200110${idx}`;
			const dummyNik = `00000000000000${idx}`;
			const dummyNama = `Pegawai Demo ${idx}`;
			await tx`
				UPDATE dt_umum_pegawai
				SET
					nama = ${dummyNama},
					nama_tanpa_gelar = ${dummyNama},
					nip = ${dummyNip},
					nik = ${dummyNik},
					gelar_depan = NULL,
					gelar_belakang = NULL,
					alamat = ${`Jl. Pegawai Demo No. ${idx}`},
					tempat_lahir = 'Kota Demo',
					tanggal_lahir = '1990-01-01'
				WHERE id = ${pegawais[i].id}::uuid
			`;
			await tx`
				UPDATE dt_umum_presensi_pegawai
				SET nama = ${dummyNama}, nip = ${dummyNip}
				WHERE pegawai_id = ${pegawais[i].id}::uuid
			`;
		}

		// Update kolom pegawai terdenormalisasi pada tabel lain
		const rkaKepalaRows = await tx<
			{ id: string }[]
		>`SELECT id FROM dt_perencanaan_rka_skpd_kepala ORDER BY id`;
		for (let i = 0; i < rkaKepalaRows.length; i++) {
			const idx = String(i + 1).padStart(2, '0');
			await tx`
				UPDATE dt_perencanaan_rka_skpd_kepala
				SET nama_kepala_skpd = ${`Kepala OPD Demo ${idx}`}, nip_kepala_skpd = ${`1980010120100110${idx}`}
				WHERE id = ${rkaKepalaRows[i].id}::uuid
			`;
		}
		const tapdAnggotaRows = await tx<
			{ id: string }[]
		>`SELECT id FROM dt_perencanaan_tapd_anggota ORDER BY id`;
		for (let i = 0; i < tapdAnggotaRows.length; i++) {
			const idx = String(i + 1).padStart(2, '0');
			await tx`
				UPDATE dt_perencanaan_tapd_anggota
				SET nama = ${`Anggota TAPD Demo ${idx}`}, nip = ${`1985010120120110${idx}`}
				WHERE id = ${tapdAnggotaRows[i].id}::uuid
			`;
		}
		await tx`
			UPDATE dt_umum_surat_perjalanan_dinas
			SET
				nama_ttd = 'Pejabat Penandatangan Demo',
				nip_ttd = '198001012010011001',
				spd_nama_ttd = 'Pejabat SPD Demo',
				spd_nip_ttd = '198001012010011002',
				maksud_pd = 'Perjalanan Dinas Demo',
				tempat_tujuan = 'Lokasi Tujuan Demo'
		`;
		await tx`
			UPDATE dt_umum_surat_perjalanan_dinas_pelaksana
			SET nama = 'Pelaksana PD Demo', nip = '199001012020011001'
		`;
		await tx`
			UPDATE dt_umum_surat_perjalanan_dinas_laporan
			SET nama_ttd = 'Pelapor PD Demo', nip_ttd = '199001012020011001'
		`;
		await tx`
			UPDATE dt_layanan_pengaduan
			SET
				nama_pelapor = 'Pelapor Demo',
				email_pelapor = 'pelapor@demo.digilh.local',
				telepon_pelapor = '081200000000',
				alamat_pelapor = 'Jl. Demo Pengaduan',
				nama_penerima = CASE WHEN nama_penerima IS NOT NULL THEN 'Petugas Demo' ELSE NULL END,
				nip_penerima = CASE WHEN nip_penerima IS NOT NULL THEN '199001012020011001' ELSE NULL END,
				alamat_terlapor = CASE WHEN alamat_terlapor IS NOT NULL THEN 'Jl. Terlapor Demo' ELSE NULL END,
				telepon_terlapor = CASE WHEN telepon_terlapor IS NOT NULL THEN '081200000001' ELSE NULL END,
				latitude = '-8.3925',
				longitude = '123.4139'
		`;
		await tx`
			UPDATE dt_layanan_lab_pengujian
			SET
				penandatangan1_nama = 'Penandatangan Lab 01 Demo',
				penandatangan1_nip = '198001012010011001',
				penandatangan2_nama = 'Penandatangan Lab 02 Demo',
				penandatangan2_nip = '198201012011011002',
				nama_lokasi = 'Lokasi Lab Demo',
				alamat_lokasi = 'Jl. Lokasi Lab Demo'
		`;
		await tx`
			UPDATE dt_layanan_lab_pengujian_detail
			SET
				petugas_penguji_nama = 'Penguji Lab Demo',
				petugas_penguji_nip = '199001012020011001'
		`;
		await tx`
			UPDATE dt_umum_surat_masuk
			SET
				pengirim = 'Pengirim Demo',
				perihal = 'Perihal Surat Masuk Demo',
				nama_penerima = 'Penerima Demo',
				nip_penerima = '199001012020011001'
		`;
		await tx`
			UPDATE dt_umum_surat_keluar
			SET
				perihal = 'Perihal Surat Keluar Demo',
				tujuan = ARRAY['Tujuan Demo']
		`;

		console.info(
			'11. Anonimisasi pegawai dan data sensitif selesai (nama OPD/SKPD tetap sama persis).'
		);
	});

	console.info('✅ Persiapan database dummy selesai tanpa error.');
	await sql.end();
};

main().catch(async (err) => {
	console.error('❌ Gagal menjalankan prepare-dummy-staging:', err);
	await sql.end();
	process.exit(1);
});
