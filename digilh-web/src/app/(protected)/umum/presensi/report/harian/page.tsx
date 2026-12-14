import { PresensiReportHarianPage } from '@/features/umum/presensi/components/page/report-harian';
import { TITLES } from '@/features/umum/presensi/constants';

export const metadata = { title: TITLES.reportHarian };

export default function Page() {
	return <PresensiReportHarianPage />;
}
