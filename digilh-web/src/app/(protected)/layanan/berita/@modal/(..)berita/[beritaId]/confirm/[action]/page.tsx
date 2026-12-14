import type { Metadata } from 'next';

import { BeritaConfirmPage } from '@/features/layanan/berita/components/page/confirm';
import { TITLES } from '@/features/layanan/berita/constants';

type Props = { params: Promise<{ action: string }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
	const { action } = await params;
	const title = TITLES[action as keyof typeof TITLES] || 'Konfirmasi';
	return { title };
};

export default function Page() {
	return <BeritaConfirmPage isModal />;
}
