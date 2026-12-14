import { PresensiLogVerifyPage } from '@/features/umum/presensi/components/page/log-verify';
import { TITLES } from '@/features/umum/presensi/constants';

export const metadata = { title: TITLES.verify };

export default function Page() {
	return <PresensiLogVerifyPage isModal />;
}
