import { PresensiLogListPage } from '@/features/umum/presensi/components/page/log-list';
import { TITLES } from '@/features/umum/presensi/constants';

export const metadata = { title: TITLES.logs };

export default function Page() {
	return <PresensiLogListPage />;
}
