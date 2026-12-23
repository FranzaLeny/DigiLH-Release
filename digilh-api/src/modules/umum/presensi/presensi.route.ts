import { UUID_V7_REGEX } from '@core/constants/uuid';
import factory from '@core/lib/hono/factory';

import {
	createAbsenHandler,
	deleteAbsenHandler,
	getAbsenByIdHandler,
	getAbsenListByPegawaiHandler,
	getAbsenListHandler,
	updateAbsenHandler
} from './presensi-absen.controller';
import {
	createHariLiburHandler,
	deleteHariLiburHandler,
	getHariLiburByIdHandler,
	getHariLiburListHandler,
	updateHariLiburHandler
} from './presensi-hari-libur.controller';
import {
	createPresensiLogsHandler,
	deletePresensiLogHandler,
	getPresensiLogHandler,
	getPresensiLogListHandler,
	revokePresensiLogVerificationHandler,
	verifyPresensiLogHandler
} from './presensi-log.controller';
import {
	createPresensiPengaturanHandler,
	deletePresensiPengaturanHandler,
	getPresensiPengaturanBySkpdHandler,
	getPresensiPengaturanHandler,
	getPresensiPengaturanListHandler,
	getPresensiPengaturanPegawaiHandler,
	modifyPresensiPengaturanHandler,
	upsertPresensiPengaturanPegawaiHandler
} from './presensi-pengaturan.controller';
import {
	getPresensiReportBulananHandler,
	getPresensiReportHarianHandler
} from './presensi-report.controller';

const routes = factory.createApp();

routes.post(`/pengaturan`, ...createPresensiPengaturanHandler);
routes.get('/pengaturan', ...getPresensiPengaturanListHandler);
routes.get('/pengaturan/skpd', ...getPresensiPengaturanBySkpdHandler);
routes.patch(`/pengaturan/:id{${UUID_V7_REGEX}}`, ...modifyPresensiPengaturanHandler);
routes.delete(`/pengaturan/:id{${UUID_V7_REGEX}}`, ...deletePresensiPengaturanHandler);
routes.get(`/pengaturan/:id{${UUID_V7_REGEX}}`, ...getPresensiPengaturanHandler);
routes.get(`/pengaturan/:id{${UUID_V7_REGEX}}/pegawai`, ...getPresensiPengaturanPegawaiHandler);
routes.put(`/pengaturan/:id{${UUID_V7_REGEX}}/pegawai`, ...upsertPresensiPengaturanPegawaiHandler);

routes.post('/log', ...createPresensiLogsHandler);
routes.patch(`/log/:id{${UUID_V7_REGEX}}/verifikasi`, ...verifyPresensiLogHandler);
routes.delete(`/log/:id{${UUID_V7_REGEX}}/verifikasi`, ...revokePresensiLogVerificationHandler);
routes.get('/log', ...getPresensiLogListHandler);
routes.get(`/log/:id{${UUID_V7_REGEX}}`, ...getPresensiLogHandler);
routes.delete(`/log/:id{${UUID_V7_REGEX}}`, ...deletePresensiLogHandler);

routes.post('/hari-libur', ...createHariLiburHandler);
routes.get('/hari-libur', ...getHariLiburListHandler);
routes.get(`/hari-libur/:id{${UUID_V7_REGEX}}`, ...getHariLiburByIdHandler);
routes.patch(`/hari-libur/:id{${UUID_V7_REGEX}}`, ...updateHariLiburHandler);
routes.delete(`/hari-libur/:id{${UUID_V7_REGEX}}`, ...deleteHariLiburHandler);

routes.post('/absen', ...createAbsenHandler);
routes.get('/absen', ...getAbsenListHandler);
routes.get('/absen/pegawai', ...getAbsenListByPegawaiHandler);
routes.get(`/absen/:id{${UUID_V7_REGEX}}`, ...getAbsenByIdHandler);
routes.patch(`/absen/:id{${UUID_V7_REGEX}}`, ...updateAbsenHandler);
routes.delete(`/absen/:id{${UUID_V7_REGEX}}`, ...deleteAbsenHandler);

routes.get('/report/harian', ...getPresensiReportHarianHandler);
routes.get('/report/bulanan', ...getPresensiReportBulananHandler);

export const presensiRoutes = routes;
