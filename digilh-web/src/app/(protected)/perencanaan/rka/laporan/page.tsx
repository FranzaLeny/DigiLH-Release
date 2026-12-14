import { LaporanRkaPage } from '@/features/perencanaan/rka-laporan/components/page/laporan-rka';
import { TITLES } from '@/features/perencanaan/rka-laporan/constants';
import { ReportSettingsProvider } from '@/features/perencanaan/rka-laporan/providers/report-settings-provider';

export const metadata = { title: TITLES.subKegiatan };

export default function Page() {
	return (
		<ReportSettingsProvider>
			<LaporanRkaPage />
		</ReportSettingsProvider>
	);
}
