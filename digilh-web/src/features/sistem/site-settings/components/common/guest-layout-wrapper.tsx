import { cacheTag } from 'next/cache';

import { getServerOrganisasi } from '@/features/sistem/organisasi/server';
import { GuestFooter } from '@/features/sistem/site-settings/components/common/guest-footer';
import { GuestHeader } from '@/features/sistem/site-settings/components/common/guest-header';
import { BASE_URL } from '@/shared/config/app-config';

export const GuestLayoutWrapper = async ({ children }: { children: React.ReactNode }) => {
	'use cache';
	cacheTag('guest-layout', 'organisasi');
	const org = await getServerOrganisasi();
	const baseUrl = BASE_URL;
	const jsonLd = {
		'@context': 'https://schema.org',
		'@graph': [
			{
				'@type': 'GovernmentOrganization',
				'@id': `${baseUrl}/#organization`,
				name: org.nama || 'Dinas Lingkungan Hidup Kabupaten Lembata',
				alternateName: org.singkatan || 'DLH Lembata',
				url: baseUrl,
				logo: {
					'@type': 'ImageObject',
					'@id': `${baseUrl}/#logo`,
					url: org.logoUrl?.startsWith('http')
						? org.logoUrl
						: `${baseUrl}${org.logoUrl || '/images/logo/app-logo.webp'}`,
					caption: org.nama || 'DigiLH Lembata'
				},
				address: {
					'@type': 'PostalAddress',
					streetAddress: org.alamatJalan,
					addressLocality: org.kabupatenKota || 'Lembata',
					addressRegion: org.provinsi || 'Nusa Tenggara Timur',
					postalCode: org.kodePos || '86611',
					addressCountry: 'ID'
				},
				contactPoint: {
					'@type': 'ContactPoint',
					telephone: org.notelp,
					email: org.email,
					contactType: 'customer service'
				},
				sameAs: [org.facebookUrl, org.instagramUrl, org.youtubeUrl, org.twitterUrl].filter(Boolean)
			},
			{
				'@type': 'WebSite',
				'@id': `${baseUrl}/#website`,
				url: baseUrl,
				name: 'DigiLH Lembata',
				description: 'Portal Resmi Dinas Lingkungan Hidup Kabupaten Lembata',
				publisher: { '@id': `${baseUrl}/#organization` },
				inLanguage: 'id-ID'
			},
			{
				'@type': 'WebPage',
				'@id': `${baseUrl}/#webpage`,
				url: baseUrl,
				name: 'DigiLH Lembata - Tata Kelola Lingkungan Hidup Kab. Lembata',
				description:
					'DigiLH adalah platform tata kelola terpadu Dinas Lingkungan Hidup Kabupaten Lembata untuk administrasi dinas, presensi, anggaran, dan pengaduan masyarakat.',
				isPartOf: { '@id': `${baseUrl}/#website` },
				about: { '@id': `${baseUrl}/#organization` },
				inLanguage: 'id-ID'
			}
		]
	};

	return (
		<div
			className='font-guest flex min-h-screen max-w-full flex-col antialiased'
			key='GuestLayoutWrapper'
		>
			<script
				// biome-ignore lint/security/noDangerouslySetInnerHtml: <>
				dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
				type='application/ld+json'
			/>
			<a
				className='sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-100 focus:rounded-lg focus:bg-emerald-800 focus:px-4 focus:py-2.5 focus:font-semibold focus:text-white focus:shadow-xl focus:outline-none print:hidden'
				href='#main-content'
			>
				Lewati ke konten utama
			</a>
			<GuestHeader organisasi={org} />
			<main
				className='h-fit min-h-screen w-full flex-1 grow focus:outline-none'
				id='main-content'
				tabIndex={-1}
			>
				{children}
			</main>
			<GuestFooter organisasi={org} />
		</div>
	);
};
