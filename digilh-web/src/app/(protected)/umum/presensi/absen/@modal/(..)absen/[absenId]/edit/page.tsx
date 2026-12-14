import { PresensiAbsenEditPage } from '@/features/umum/presensi/components/page/absen-edit';
import { TITLES } from '@/features/umum/presensi/constants';

export const metadata = { title: TITLES.editAbsen };

export default function Page() {
	return <PresensiAbsenEditPage isModal />;
}
