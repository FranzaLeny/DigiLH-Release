import type { Metadata } from 'next';

import { HomePage } from '@/features/sistem/site-settings/components/page/home';

export const metadata: Metadata = {
	title: { absolute: 'DLH Kab. Lembata - Layanan Digital Lingkungan Hidup' },
	description:
		'Website resmi DLH Kab. Lembata. Layanan terpadu persetujuan lingkungan, uji kualitas air/udara, bank sampah, dan keterbukaan informasi publik.'
};

export default function Page() {
	return <HomePage />;
}
