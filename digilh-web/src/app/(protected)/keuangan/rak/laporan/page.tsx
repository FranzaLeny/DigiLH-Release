import type { Metadata } from 'next';

import { RakLaporanPage } from '@/features/keuangan/rak/components/page/rak-laporan-page';
import { SettingsSheet } from '@/features/perencanaan/rka-laporan/components/common/settings-sheet';
import { ReportSettingsProvider } from '@/features/perencanaan/rka-laporan/providers/report-settings-provider';

export const metadata: Metadata = { title: 'Laporan RAK' };

export default function Page() {
	return (
		<ReportSettingsProvider>
			<RakLaporanPage />
			<SettingsSheet isRka={false} />
		</ReportSettingsProvider>
	);
}
