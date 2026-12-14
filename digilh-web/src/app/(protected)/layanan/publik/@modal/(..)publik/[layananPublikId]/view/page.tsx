import { LayananPublikViewPage } from '@/features/layanan/layanan-publik/components/page/view';
import { TITLES } from '@/features/layanan/layanan-publik/constants';

export const metadata = { title: TITLES.view };

export default function Page() {
	return <LayananPublikViewPage isModal />;
}
