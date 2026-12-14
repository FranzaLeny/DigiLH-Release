import { relations } from 'drizzle-orm';

import { pengaduan } from '@modules/layanan/pengaduan/pengaduan.schema';
import { akun } from '@modules/perencanaan/akun/akun.schema';
import { rkaJadwal } from '@modules/perencanaan/rka-jadwal/rka-jadwal.schema';
import { rkaGiat } from '@modules/perencanaan/rka-kegiatan/rka-kegiatan.schema';
import { rkaSubGiat } from '@modules/perencanaan/rka-sub-kegiatan/rka-sub-kegiatan.schema';
import { tahapan } from '@modules/perencanaan/tahapan/tahapan.schema';
import { suratKlasifikasi } from '@modules/umum/klasifikasi-surat/klasifikasi-surat.schema';
import { kopSurat } from '@modules/umum/kop-surat/kop-surat.schema';
import { pangkatGolongan } from '@modules/umum/pangkat-golongan/pangkat-golongan.schema';
import { pegawai } from '@modules/umum/pegawai/pegawai.schema';
import { penomoran } from '@modules/umum/penomoran/penomoran.schema';
import { perjalananDinas } from '@modules/umum/perjalanan-dinas/perjalanan-dinas.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';
import { suratKeluar } from '@modules/umum/surat-keluar/surat-keluar.schema';

import { account, session, user } from './auth.schema';

export const userRelations = relations(user, ({ many }) => ({
	sessions: many(session),
	accounts: many(account),
	penomoranCreated: many(penomoran, { relationName: 'penomoran_created_by' }),
	penomoranUpdated: many(penomoran, { relationName: 'penomoran_updated_by' }),
	suratKeluarCreated: many(suratKeluar, { relationName: 'surat_keluar_created_by' }),
	suratKeluarUpdated: many(suratKeluar, { relationName: 'surat_keluar_updated_by' }),
	suratKlasifikasiCreated: many(suratKlasifikasi, { relationName: 'surat_klasifikasi_created_by' }),
	suratKlasifikasiUpdated: many(suratKlasifikasi, { relationName: 'surat_klasifikasi_updated_by' }),
	perjalananDinasCreated: many(perjalananDinas, { relationName: 'perjalanan_dinas_created_by' }),
	perjalananDinasUpdated: many(perjalananDinas, { relationName: 'perjalanan_dinas_updated_by' }),

	skpdCreated: many(skpd, { relationName: 'skpd_created_by' }),
	skpdUpdated: many(skpd, { relationName: 'skpd_updated_by' }),
	pengaduanCreated: many(pengaduan, { relationName: 'pengaduan_created_by_user' }),
	pengaduanUpdated: many(pengaduan, { relationName: 'pengaduan_updated_by_user' }),
	prncAkunCreated: many(akun, { relationName: 'akun_created_by' }),
	prncAkunUpdated: many(akun, { relationName: 'akun_updated_by' }),
	tahapanCreated: many(tahapan, { relationName: 'tahapan_created_by' }),
	tahapanUpdated: many(tahapan, { relationName: 'tahapan_updated_by' }),
	rkaJadwalCreated: many(rkaJadwal, { relationName: 'rka_jadwal_created_by' }),
	rkaJadwalUpdated: many(rkaJadwal, { relationName: 'rka_jadwal_updated_by' }),
	rkaGiatCreated: many(rkaGiat, { relationName: 'rka_giat_created_by' }),
	rkaGiatUpdated: many(rkaGiat, { relationName: 'rka_giat_updated_by' }),
	rkaSubGiatCreated: many(rkaSubGiat, { relationName: 'rka_sub_giat_created_by' }),
	rkaSubGiatUpdated: many(rkaSubGiat, { relationName: 'rka_sub_giat_updated_by' }),
	kopSuratCreated: many(kopSurat, { relationName: 'kop_surat_created_by' }),
	kopSuratUpdated: many(kopSurat, { relationName: 'kop_surat_updated_by' }),
	pangkatGolonganCreated: many(pangkatGolongan, { relationName: 'pangkat_golongan_created_by' }),
	pangkatGolonganUpdated: many(pangkatGolongan, { relationName: 'pangkat_golongan_updated_by' }),
	pegawaiCreated: many(pegawai, { relationName: 'pegawai_created_by' }),
	pegawaiUpdated: many(pegawai, { relationName: 'pegawai_updated_by' })
}));
export const sessionRelations = relations(session, ({ one }) => ({
	user: one(user, { fields: [session.userId], references: [user.id] })
}));
export const accountRelations = relations(account, ({ one }) => ({
	user: one(user, { fields: [account.userId], references: [user.id] })
}));
