import { PresensiPengaturanCreatePage } from '@/features/umum/presensi/components/page/pengaturan-create';
import { TITLES } from '@/features/umum/presensi/constants';

export const metadata = { title: TITLES.createSettings };

export default function Page() {
	return <PresensiPengaturanCreatePage isModal />;
}
