import { PresensiAbsenCreatePage } from '@/features/umum/presensi/components/page/absen-create';
import { TITLES } from '@/features/umum/presensi/constants';

export const metadata = { title: TITLES.createAbsen };

export default function Page() {
	return <PresensiAbsenCreatePage isModal />;
}
