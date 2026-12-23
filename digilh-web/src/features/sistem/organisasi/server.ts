import { cacheTag } from 'next/cache';

import { APP_CONFIG } from '@/shared/config/app-config';
import { getOrganisasi } from './service';
import type { OrganisasiDetail } from './types';

export const getServerOrganisasi = async () => {
	'use cache';
	cacheTag('organisasi');
	const DEFAULT_ORGANISASI_PAYLOAD: OrganisasiDetail = {
		nama: APP_CONFIG.organization,
		singkatan: APP_CONFIG.brandName,
		deskripsi: APP_CONFIG.description,
		visi: 'Visi Organisasi',
		misi: ['Misi 1 Organisasi', 'Misi 2 Organisasi.'],
		pengumuman: 'Pengumuman',
		alamatJalan: 'Nama Jalan Organisasi',
		desaKel: 'Lewoleba Tengah',
		kecamatan: 'Nubatukan',
		kabupatenKota: 'Lembata',
		provinsi: 'Nusa Tenggara Timur',
		kodePos: '86611',
		notelp: '(0383) 2343335',
		whatsapp: '6281234567890',
		email: 'dinaslingkunganhidup2016@gmail.com',
		logoUrl: '/images/logo/app-logo.webp',
		facebookUrl: 'https://facebook.com/dlhlembata',
		instagramUrl: 'https://instagram.com/dlhlembata',
		youtubeUrl: 'https://youtube.com/@dlhlembata',
		twitterUrl: 'https://twitter.com/dlhlembata',
		heroBannerUrl: '/images/landing/hero-lembata.webp',
		heroTitle: 'Dinas Lingkungan Hidup Kabupaten Lembata',
		heroDeskripsi: 'Aksi Nyata untuk Lembata Lestari, Jaga Bumi Lomblen Hari Ini dan Nanti.',
		latitude: '-8.392526772110958',
		longitude: '123.41397774603502',
		mapUrl: 'https://maps.google.com/?q=-8.392526772110958,123.41397774603502',
		createdAt: '2026-10-12T09:03:30.613Z',
		id: 'org-contants',
		updatedAt: '2026-10-12T09:03:30.613Z',
		subOrganisasi: []
	};

	try {
		const org = await getOrganisasi().catch(() => {
			return null;
		});
		return org || DEFAULT_ORGANISASI_PAYLOAD;
	} catch {
		return DEFAULT_ORGANISASI_PAYLOAD;
	}
};
