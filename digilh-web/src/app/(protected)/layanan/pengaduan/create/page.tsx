import { CreatePengaduanPage } from '@/features/layanan/pengaduan/components/page/create';
import { TITLES } from '@/features/layanan/pengaduan/constants';

export const metadata = { title: TITLES.create };

export default function Page() {
	return <CreatePengaduanPage />;
}
