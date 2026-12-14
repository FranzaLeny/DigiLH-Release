import { LayananPublikEditPage } from '@/features/layanan/layanan-publik/components/page/edit';
import { TITLES } from '@/features/layanan/layanan-publik/constants';

export const metadata = { title: TITLES.edit };

export default function Page() {
	return <LayananPublikEditPage isModal />;
}
