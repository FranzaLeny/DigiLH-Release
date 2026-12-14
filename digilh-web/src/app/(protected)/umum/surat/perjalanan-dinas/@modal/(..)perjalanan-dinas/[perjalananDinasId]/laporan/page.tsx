import { PerjalananDinasLaporanPage } from '@/features/umum/perjalanan-dinas/components/page/laporan';
import { TITLES } from '@/features/umum/perjalanan-dinas/constants';

export const metadata = { title: TITLES.laporan };

export default function Page() {
	return <PerjalananDinasLaporanPage isModal />;
}
