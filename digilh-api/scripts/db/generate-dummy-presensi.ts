import { and, eq, gte, inArray, lte } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { calculateHaversineDistance } from '@core/utils/coordinates';
import * as schema from '@modules/schema';

// Helper to generate a random time with variance in minutes around target time in WITA (UTC+8)
const getRandomTimeWithVariance = (
	dateStr: string,
	timeStr: string,
	varianceMinutes: number = 20
): Date => {
	const [hStr, mStr] = timeStr.split(':');
	const hour = parseInt(hStr || '0', 10);
	const minute = parseInt(mStr || '0', 10);
	const sec = Math.floor(Math.random() * 60);

	// Generate target Date in WITA (UTC+8) timezone
	const pad = (n: number) => String(n).padStart(2, '0');
	const waktu = new Date(`${dateStr}T${pad(hour)}:${pad(minute)}:${pad(sec)}+08:00`);

	// Add random offset between -varianceMinutes and +varianceMinutes
	const offsetMinutes = Math.floor(Math.random() * (varianceMinutes * 2 + 1)) - varianceMinutes;
	waktu.setMinutes(waktu.getMinutes() + offsetMinutes);
	return waktu;
};

// Helper to generate stable device ID for each employee
const getStableDeviceId = (pegawaiId: string): string => {
	const hash = pegawaiId.split('-')[0] || 'ABCD';
	return `DEVICE-${hash.toUpperCase()}`;
};

// Main generator execution
const main = async () => {
	console.info('==================================================');
	console.info('🚀 MEMULAI GENERASI DATA DUMMY PRESENSI...');
	console.info('==================================================');

	// Parse arguments
	const args = process.argv.slice(2);
	let month = new Date().getMonth() + 1; // 1-12, default to current month
	let year = new Date().getFullYear();
	let specificSkpdId: string | undefined;

	for (const arg of args) {
		if (arg.startsWith('--month=') || arg.startsWith('-m=')) {
			month = parseInt(arg.split('=')[1], 10);
		} else if (arg.startsWith('--year=') || arg.startsWith('-y=')) {
			year = parseInt(arg.split('=')[1], 10);
		} else if (arg.startsWith('--skpd=') || arg.startsWith('-s=')) {
			specificSkpdId = arg.split('=')[1];
		}
	}

	console.info(`Target Bulan: ${month} / Tahun: ${year}`);
	if (specificSkpdId) {
		console.info(`Filter SKPD ID: ${specificSkpdId}`);
	}

	// 1. Get calendar days for the target month and filter for weekdays
	const startDate = new Date(Date.UTC(year, month - 1, 1));
	const days: string[] = [];
	const tempDate = new Date(startDate);
	while (tempDate.getUTCMonth() === month - 1) {
		const dayOfWeek = tempDate.getUTCDay();
		// Skip weekends (0 = Sunday, 6 = Saturday)
		if (dayOfWeek !== 0 && dayOfWeek !== 6) {
			const yyyy = tempDate.getUTCFullYear();
			const mm = String(tempDate.getUTCMonth() + 1).padStart(2, '0');
			const dd = String(tempDate.getUTCDate()).padStart(2, '0');
			days.push(`${yyyy}-${mm}-${dd}`);
		}
		tempDate.setUTCDate(tempDate.getUTCDate() + 1);
	}

	if (days.length === 0) {
		console.error('❌ Tidak ada hari kerja (weekday) ditemukan untuk bulan tersebut.');
		process.exit(1);
	}

	const startDateStr = days[0];
	const endDateStr = days[days.length - 1];
	console.info(
		`Jumlah hari kerja ditemukan: ${days.length} hari (${startDateStr} s.d. ${endDateStr})`
	);

	// 2. Fetch active settings (presensiPengaturan)
	const conditions = [eq(schema.presensiPengaturan.status, STATUS.ACTIVE)];
	if (specificSkpdId) {
		conditions.push(eq(schema.presensiPengaturan.skpdId, specificSkpdId));
	}

	const pengaturans = await db.query.presensiPengaturan.findMany({
		where: and(...conditions),
		with: { skpd: true }
	});

	if (pengaturans.length === 0) {
		console.warn('⚠️ Tidak ada pengaturan presensi yang aktif ditemukan.');
		process.exit(0);
	}

	// 3. Fetch admin users to use as verifikators
	const adminUsers = await db
		.select({ id: schema.user.id })
		.from(schema.user)
		.where(eq(schema.user.role, 'admin'));
	const adminUserIds = adminUsers.map((u) => u.id);
	const defaultAdminId = adminUserIds[0] || crypto.randomUUID();
	console.info(`Daftar verifikator (admin) tersedia: ${adminUserIds.length} user`);

	// 4. Generate random holidays (1 to 3 days) globally
	console.info(`\n🚀 Simulasi hari libur random secara global...`);
	await db
		.delete(schema.presensiHariLibur)
		.where(
			and(
				gte(schema.presensiHariLibur.tanggal, startDateStr),
				lte(schema.presensiHariLibur.tanggal, endDateStr)
			)
		);

	const numHolidays = Math.floor(Math.random() * 3) + 1; // 1 to 3 days
	const holidayDays = [...days].sort(() => 0.5 - Math.random()).slice(0, numHolidays);
	const holidayMap = new Set(holidayDays);

	const holidaysToInsert: (typeof schema.presensiHariLibur.$inferInsert)[] = [];
	for (const [index, hDay] of holidayDays.entries()) {
		holidaysToInsert.push({
			id: crypto.randomUUID(),
			tanggal: hDay,
			nama: `Libur Bersama Dummy ${String.fromCharCode(65 + index)}`,
			tipe: Math.random() > 0.5 ? 'libur_nasional' : 'cuti_bersama',
			keterangan: 'Simulasi Hari Libur Dummy',
			createdBy: defaultAdminId,
			updatedBy: defaultAdminId
		});
	}

	if (holidaysToInsert.length > 0) {
		await db.insert(schema.presensiHariLibur).values(holidaysToInsert);
		console.info(`✅ Berhasil membuat ${holidaysToInsert.length} hari libur global.`);
	}

	let totalInsertedLogs = 0;
	let totalInsertedAbsens = 0;

	for (const peng of pengaturans) {
		console.info(`\n🏢 Memproses SKPD: ${peng.skpd.nama}`);

		// Get registered pegawai in presensiPegawai
		let listPegawai = await db.query.presensiPegawai.findMany({
			where: eq(schema.presensiPegawai.pengaturanId, peng.id)
		});

		// Fallback: If presensiPegawai is empty, sync from pegawai table
		if (listPegawai.length === 0) {
			console.info(
				`   ⚠️ Daftar pegawai kosong untuk pengaturan ini. Menyinkronkan dari data pegawai aktif...`
			);
			const pegawaiAktif = await db.query.pegawai.findMany({
				where: and(eq(schema.pegawai.skpdId, peng.skpdId), eq(schema.pegawai.status, STATUS.ACTIVE))
			});

			if (pegawaiAktif.length === 0) {
				console.info(`   ❌ Tidak ada pegawai aktif di SKPD ini. Melewati.`);
				continue;
			}

			// Insert into presensiPegawai
			const insertValues = pegawaiAktif.map((peg, index) => ({
				pengaturanId: peng.id,
				pegawaiId: peg.id,
				nomorUrut: index + 1,
				jenisPegawai: peg.jenisPegawai,
				jenisKelamin: peg.jenisKelamin,
				nama: peg.nama,
				nip: peg.nip,
				jabatan: peg.jabatan,
				kodePangkatGolongan: peg.kodePangkatGolongan,
				eselon: peg.eselon,
				status: STATUS.ACTIVE,
				createdBy: peg.createdBy,
				updatedBy: peg.updatedBy
			}));

			await db.insert(schema.presensiPegawai).values(insertValues);
			console.info(`   ✅ Berhasil menyinkronkan ${insertValues.length} pegawai ke pengaturan.`);

			// Refetch
			listPegawai = await db.query.presensiPegawai.findMany({
				where: eq(schema.presensiPegawai.pengaturanId, peng.id)
			});
		}

		console.info(`   Jumlah pegawai terdaftar: ${listPegawai.length} orang`);

		const pegawaiIds = listPegawai.map((p) => p.pegawaiId);

		// Delete existing logs for this date range and these pegawais
		console.info(`   Menghapus data presensi log lama untuk bulan ini (jika ada)...`);
		await db
			.delete(schema.presensiLog)
			.where(
				and(
					inArray(schema.presensiLog.pegawaiId, pegawaiIds),
					gte(schema.presensiLog.tanggal, startDateStr),
					lte(schema.presensiLog.tanggal, endDateStr)
				)
			);

		// Delete existing absen for this date range and these pegawais
		console.info(`   Menghapus data presensi absen lama untuk bulan ini (jika ada)...`);
		await db
			.delete(schema.presensiAbsen)
			.where(
				and(
					inArray(schema.presensiAbsen.pegawaiId, pegawaiIds),
					gte(schema.presensiAbsen.tanggal, startDateStr),
					lte(schema.presensiAbsen.tanggal, endDateStr)
				)
			);

		const logsToInsert: (typeof schema.presensiLog.$inferInsert)[] = [];
		const absensToInsert: (typeof schema.presensiAbsen.$inferInsert)[] = [];
		const baseLat = Number(peng.latitude);
		const baseLong = Number(peng.longitude);

		const rejectReasons = [
			'Foto wajah tidak jelas / tidak terdeteksi',
			'Lokasi presensi tidak sesuai dengan titik penugasan',
			'Tidak mengenakan atribut seragam dinas lengkap',
			'Melakukan presensi di luar jam yang ditentukan tanpa keterangan'
		];

		for (const dateStr of days) {
			const isHoliday = holidayMap.has(dateStr);

			for (const peg of listPegawai) {
				const pegawaiId = peg.pegawaiId;
				const deviceId = getStableDeviceId(pegawaiId);

				// 1. Holiday logic
				if (isHoliday) {
					// 5% chance of tugas on holiday
					if (Math.random() < 0.05) {
						absensToInsert.push({
							id: crypto.randomUUID(),
							skpdId: peng.skpdId,
							pegawaiId: pegawaiId,
							tanggal: dateStr,
							tipe: 'tugas',
							keterangan: 'Tugas Dinas Hari Libur',
							status: STATUS.APPROVED,
							createdBy: defaultAdminId,
							updatedBy: defaultAdminId
						});
					}
					continue;
				}

				// 2. Weekday simulation logic
				// 10% total chance of having a valid excuse (Absen: cuti, tugas, sakit)
				const randAbs = Math.random() * 100;
				if (randAbs < 10) {
					let tipeAbsen: 'cuti' | 'sakit' | 'tugas';
					let ketAbsen: string;

					if (randAbs < 4) {
						tipeAbsen = 'cuti';
						ketAbsen = 'Cuti Tahunan';
					} else if (randAbs < 8) {
						tipeAbsen = 'tugas';
						ketAbsen = 'Tugas Luar Kantor';
					} else {
						tipeAbsen = 'sakit';
						ketAbsen = 'Sakit Demam';
					}

					absensToInsert.push({
						id: crypto.randomUUID(),
						skpdId: peng.skpdId,
						pegawaiId: pegawaiId,
						tanggal: dateStr,
						tipe: tipeAbsen,
						keterangan: ketAbsen,
						status: STATUS.APPROVED,
						createdBy: defaultAdminId,
						updatedBy: defaultAdminId
					});

					// No presensi logs are created for absent excuse days
					continue;
				}

				// 3. Normal weekday logs generation
				// Distribution:
				// - 80% chance: Hadir Lengkap (All 4 logs)
				// - 10% chance: Hadir Tanpa Istirahat (Only masuk & pulang)
				// - 5% chance: Hadir Tidak Lengkap Lainnya (1-3 logs)
				// - 5% chance: Alpa (0 logs, no excuse)
				const randAtt = Math.random() * 100;
				let typesToGenerate: ('masuk' | 'mulai-istirahat' | 'selesai-istirahat' | 'pulang')[] = [];

				if (randAtt < 80) {
					typesToGenerate = ['masuk', 'mulai-istirahat', 'selesai-istirahat', 'pulang'];
				} else if (randAtt < 90) {
					typesToGenerate = ['masuk', 'pulang'];
				} else if (randAtt < 95) {
					const allTypes: ('masuk' | 'mulai-istirahat' | 'selesai-istirahat' | 'pulang')[] = [
						'masuk',
						'mulai-istirahat',
						'selesai-istirahat',
						'pulang'
					];
					const count = Math.floor(Math.random() * 3) + 1; // 1-3 logs
					typesToGenerate = allTypes.sort(() => 0.5 - Math.random()).slice(0, count);
					const chronologicalOrder = ['masuk', 'mulai-istirahat', 'selesai-istirahat', 'pulang'];
					typesToGenerate.sort((a, b) => chronologicalOrder.indexOf(a) - chronologicalOrder.indexOf(b));
				} else {
					// Alpa (sengaja tidak melakukan presensi)
					continue;
				}

				for (const tipe of typesToGenerate) {
					let baseTimeStr = peng.jamMasuk;
					if (tipe === 'mulai-istirahat') {
						baseTimeStr = peng.jamIstirahatMulai;
					} else if (tipe === 'selesai-istirahat') {
						baseTimeStr = peng.jamIstirahatSelesai;
					} else if (tipe === 'pulang') {
						baseTimeStr = peng.jamPulang;
					}

					// Time calculation with +/- 20 minutes variance
					const waktu = getRandomTimeWithVariance(dateStr, baseTimeStr, 20);

					// Geolocation (92% inside radius, 8% outside radius)
					const isOutside = Math.random() < 0.08;
					let logLatStr: string;
					let logLongStr: string;
					let isLuarRadiusVal: number;
					let statusVal: number;
					let verifikatorIdVal: string | null = null;
					let waktuVerifikasiVal: Date | null = null;
					let alasanPenolakanVal: string | null = null;
					let keteranganVal: string | null = null;

					if (!isOutside) {
						const offsetLat = (Math.random() - 0.5) * 0.0004;
						const offsetLong = (Math.random() - 0.5) * 0.0004;
						logLatStr = (baseLat + offsetLat).toFixed(8);
						logLongStr = (baseLong + offsetLong).toFixed(8);
						isLuarRadiusVal = 0;
						statusVal = STATUS.APPROVED;
					} else {
						const dirLat = Math.random() > 0.5 ? 1 : -1;
						const dirLong = Math.random() > 0.5 ? 1 : -1;
						const offsetLat = dirLat * (0.05 + Math.random() * 0.05);
						const offsetLong = dirLong * (0.05 + Math.random() * 0.05);
						logLatStr = (baseLat + offsetLat).toFixed(8);
						logLongStr = (baseLong + offsetLong).toFixed(8);
						isLuarRadiusVal = 1;

						const dist = calculateHaversineDistance(
							{ latitude: baseLat, longitude: baseLong },
							{ latitude: Number(logLatStr), longitude: Number(logLongStr) }
						);
						const formattedDist =
							dist >= 1000 ? `${(dist / 1000).toFixed(2)} km` : `${Math.round(dist)} meter`;
						keteranganVal = `Presensi luar radius ${formattedDist}`;

						const verifyRand = Math.random();
						if (verifyRand < 0.45) {
							statusVal = STATUS.APPROVED;
							verifikatorIdVal =
								adminUserIds.length > 0
									? adminUserIds[Math.floor(Math.random() * adminUserIds.length)]
									: null;
							waktuVerifikasiVal = new Date(
								waktu.getTime() + (Math.floor(Math.random() * 60) + 15) * 60 * 1000
							);
						} else if (verifyRand < 0.6) {
							statusVal = STATUS.REJECTED;
							verifikatorIdVal =
								adminUserIds.length > 0
									? adminUserIds[Math.floor(Math.random() * adminUserIds.length)]
									: null;
							waktuVerifikasiVal = new Date(
								waktu.getTime() + (Math.floor(Math.random() * 60) + 15) * 60 * 1000
							);
							alasanPenolakanVal = rejectReasons[Math.floor(Math.random() * rejectReasons.length)];
						} else {
							statusVal = STATUS.PENDING;
						}
					}

					const fotoUrlVal = `https://images.lingkungan.web.id/public/presensi/${pegawaiId}/${dateStr}-${tipe}.jpg`;

					logsToInsert.push({
						id: crypto.randomUUID(),
						pegawaiId: pegawaiId,
						tanggal: dateStr,
						tipe: tipe,
						waktu: waktu,
						latitude: logLatStr,
						longitude: logLongStr,
						fotoUrl: fotoUrlVal,
						status: statusVal,
						verifikatorId: verifikatorIdVal,
						isLuarRadius: isLuarRadiusVal,
						waktuVerifikasi: waktuVerifikasiVal,
						alasanPenolakan: alasanPenolakanVal,
						keterangan: keteranganVal,
						deviceId: deviceId,
						pengaturanId: peng.id
					});
				}
			}
		}

		// Insert absens to database
		if (absensToInsert.length > 0) {
			console.info(`   Menyimpan ${absensToInsert.length} data presensi absen baru ke database...`);
			const abChunkSize = 200;
			for (let i = 0; i < absensToInsert.length; i += abChunkSize) {
				const chunk = absensToInsert.slice(i, i + abChunkSize);
				await db.insert(schema.presensiAbsen).values(chunk).onConflictDoNothing();
			}
			totalInsertedAbsens += absensToInsert.length;
		}

		// Insert logs to database
		if (logsToInsert.length > 0) {
			console.info(`   Menyimpan ${logsToInsert.length} data presensi log baru ke database...`);
			const chunkSize = 200;
			for (let i = 0; i < logsToInsert.length; i += chunkSize) {
				const chunk = logsToInsert.slice(i, i + chunkSize);
				await db.insert(schema.presensiLog).values(chunk).onConflictDoNothing();
			}
			totalInsertedLogs += logsToInsert.length;
		}

		console.info(
			`   ✅ Selesai memproses SKPD ${peng.skpd.nama}. Logs: ${logsToInsert.length}, Absens: ${absensToInsert.length}`
		);
	}

	console.info('\n==================================================');
	console.info(`✨ SELESAI.`);
	console.info(`   Total data presensi log berhasil dibuat: ${totalInsertedLogs} baris`);
	console.info(`   Total data presensi absen berhasil dibuat: ${totalInsertedAbsens} baris`);
	console.info('==================================================');
};

main()
	.then(() => process.exit(0))
	.catch((err) => {
		console.error('❌ Terjadi kesalahan fatal:', err);
		process.exit(1);
	});
