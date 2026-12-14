import { PresensiHariLiburConfirmPage } from '@/features/umum/presensi/components/page/hari-libur-confirm';
import { TITLES } from '@/features/umum/presensi/constants';

export const metadata = { title: TITLES.deleteHariLibur };

export default function Page() {
	return <PresensiHariLiburConfirmPage isModal />;
}
