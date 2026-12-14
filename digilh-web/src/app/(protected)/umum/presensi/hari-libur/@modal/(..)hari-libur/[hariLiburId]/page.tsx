import { PresensiHariLiburDetailPage } from '@/features/umum/presensi/components/page/hari-libur-detail';
import { TITLES } from '@/features/umum/presensi/constants';

export const metadata = { title: TITLES.detail };

export default function Page() {
	return <PresensiHariLiburDetailPage isModal />;
}
