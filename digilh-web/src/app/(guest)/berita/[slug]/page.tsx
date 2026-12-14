import type { Metadata } from 'next';
import { cacheTag } from 'next/cache';
import { notFound } from 'next/navigation';

import {
	getServerBeritaBySlug,
	getServerBeritaDetailData
} from '@/features/layanan/berita/actions';
import { GuestNewsDetailPage } from '@/features/layanan/berita/components/page/guest-news-detail';
import { getStorageUrl } from '@/shared/utils/storage';

type PageProps = { params: Promise<{ slug: string }> };
export const generateMetadata = async ({ params }: PageProps): Promise<Metadata> => {
	'use cache';
	const { slug } = await params;
	cacheTag('berita', `berita-${slug}`);
	try {
		const berita = await getServerBeritaBySlug(slug);
		if (!berita) return { title: 'Berita Tidak Ditemukan' };

		const imageUrl = berita.gambarSampul ? getStorageUrl(berita.gambarSampul) : undefined;

		return {
			title: berita.judul,
			description: berita.ringkasan,
			keywords: berita.tags && berita.tags.length > 0 ? berita.tags : undefined,
			openGraph: {
				title: berita.judul,
				description: berita.ringkasan,
				type: 'article',
				publishedTime: berita.publishedAt || berita.createdAt,
				modifiedTime: berita.updatedAt,
				section: berita.kategori?.nama,
				tags: berita.tags || undefined,
				authors: berita.penulis ? [berita.penulis] : ['Tim Humas DLH Kabupaten Lembata'],
				images: imageUrl ? [{ url: imageUrl, width: 1200, height: 630, alt: berita.judul }] : undefined
			},
			twitter: {
				card: 'summary_large_image',
				title: berita.judul,
				description: berita.ringkasan,
				images: imageUrl ? [imageUrl] : undefined
			}
		};
	} catch {
		return { title: 'Berita Tidak Ditemukan' };
	}
};

export default async function Page({ params }: PageProps) {
	'use cache';
	const { slug } = await params;
	cacheTag('berita', `berita-${slug}`);
	const detail = await getServerBeritaDetailData(slug);

	if (!detail) {
		notFound();
	}

	const { berita, popularNews, relatedNews } = detail;
	const imageUrl = berita.gambarSampul ? getStorageUrl(berita.gambarSampul) : undefined;
	const jsonLd = {
		'@context': 'https://schema.org',
		'@type': 'NewsArticle',
		headline: berita.judul,
		description: berita.ringkasan,
		image: imageUrl ? [imageUrl] : undefined,
		datePublished: berita.publishedAt || berita.createdAt,
		dateModified: berita.updatedAt || berita.publishedAt || berita.createdAt,
		author: [{ '@type': 'Organization', name: berita.penulis || 'Tim Humas DLH Kabupaten Lembata' }],
		publisher: { '@type': 'GovernmentOrganization', name: 'Dinas Lingkungan Hidup Kabupaten Lembata' }
	};

	return (
		<>
			<script
				/* biome-ignore lint/security/noDangerouslySetInnerHtml: Structured JSON-LD SEO Schema */
				dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
				type='application/ld+json'
			/>
			<GuestNewsDetailPage data={berita} popularNews={popularNews} relatedNews={relatedNews} />
		</>
	);
}
