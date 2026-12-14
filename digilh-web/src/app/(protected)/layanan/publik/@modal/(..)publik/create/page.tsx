import { LayananPublikCreatePage } from '@/features/layanan/layanan-publik/components/page/create';
import { TITLES } from '@/features/layanan/layanan-publik/constants';

export const metadata = { title: TITLES.create };

export default function Page() {
	return <LayananPublikCreatePage isModal />;
}
