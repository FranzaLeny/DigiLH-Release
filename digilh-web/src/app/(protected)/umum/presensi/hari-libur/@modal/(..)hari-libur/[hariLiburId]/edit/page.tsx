import { PresensiHariLiburEditPage } from '@/features/umum/presensi/components/page/hari-libur-edit';
import { TITLES } from '@/features/umum/presensi/constants';

export const metadata = { title: TITLES.editHariLibur };

export default function Page() {
	return <PresensiHariLiburEditPage isModal />;
}
