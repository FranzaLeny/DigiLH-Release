import type { Metadata } from 'next';

import { RakLaporanPage } from '@/features/keuangan/rak/components/page/rak-laporan-page';
import { TITLES } from '@/features/keuangan/rak/constants';
import { SettingsSheet } from '@/features/perencanaan/rka-laporan/components/common/settings-sheet';
import { ReportSettingsProvider } from '@/features/perencanaan/rka-laporan/providers/report-settings-provider';

export const metadata: Metadata = { title: TITLES.laporan };

export default function Page() {
	return (
		<ReportSettingsProvider>
			<RakLaporanPage />
			<SettingsSheet isRka={false} />
		</ReportSettingsProvider>
	);
}
