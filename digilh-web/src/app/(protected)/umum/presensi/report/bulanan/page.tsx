import { PresensiReportBulananPage } from '@/features/umum/presensi/components/page/report-bulanan';
import { TITLES } from '@/features/umum/presensi/constants';

export const metadata = { title: TITLES.reportBulanan };

export default function Page() {
	return <PresensiReportBulananPage />;
}
