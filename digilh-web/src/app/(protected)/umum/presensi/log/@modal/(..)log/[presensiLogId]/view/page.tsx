import { PresensiLogViewPage } from '@/features/umum/presensi/components/page/log-view';
import { TITLES } from '@/features/umum/presensi/constants';

export const metadata = { title: TITLES.detail };

export default function Page() {
	return <PresensiLogViewPage isModal />;
}
