import { PresensiPengaturanEditPage } from '@/features/umum/presensi/components/page/pengaturan-edit';
import { TITLES } from '@/features/umum/presensi/constants';

export const metadata = { title: TITLES.editSettings };

export default function Page() {
	return <PresensiPengaturanEditPage isModal />;
}
