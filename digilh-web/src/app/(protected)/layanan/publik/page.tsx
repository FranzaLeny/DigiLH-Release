import { LayananPublikListPage } from '@/features/layanan/layanan-publik/components/page/list';
import { TITLES } from '@/features/layanan/layanan-publik/constants';

export const metadata = { title: TITLES.list };

export default function Page() {
	return <LayananPublikListPage />;
}
