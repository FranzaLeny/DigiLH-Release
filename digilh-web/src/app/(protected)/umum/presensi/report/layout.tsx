'use client';

import {
	PresensiReportSettingsSheet,
	ReportSettingsProvider
} from '@/features/umum/presensi/providers/report-settings-provider';

export default function Layout({ children }: { children: React.ReactNode }) {
	return (
		<ReportSettingsProvider>
			{children}
			<PresensiReportSettingsSheet />
		</ReportSettingsProvider>
	);
}
