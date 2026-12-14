import { PresensiHariLiburCreatePage } from '@/features/umum/presensi/components/page/hari-libur-create';
import { TITLES } from '@/features/umum/presensi/constants';

export const metadata = { title: TITLES.createHariLibur };

export default function Page() {
	return <PresensiHariLiburCreatePage isModal />;
}
