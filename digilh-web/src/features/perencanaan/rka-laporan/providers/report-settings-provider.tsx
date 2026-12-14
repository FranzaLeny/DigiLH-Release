'use client';

import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';

import { DEFAULT_REPORT_SETTINGS } from '../constants';
import type { ReportSettings } from '../types';

type ReportSettingsContextType = {
	settings: ReportSettings;
	openSetting: boolean;
	setOpenSetting: React.Dispatch<React.SetStateAction<boolean>>;
	saveSettings: React.Dispatch<React.SetStateAction<ReportSettings>>;
};

const ReportSettingsContext = createContext<ReportSettingsContextType | undefined>(undefined);

export const ReportSettingsProvider = ({ children }: { children: ReactNode }) => {
	const [open, setOpen] = useState(false);
	const [settings, setSettings] = useState<ReportSettings>({
		tanggalTtd: new Date().toISOString().split('T')[0],
		...DEFAULT_REPORT_SETTINGS
	});

	useEffect(() => {
		if (typeof window !== 'undefined') {
			try {
				const stored = localStorage.getItem('rka_report_settings');
				if (stored) {
					const parsed = JSON.parse(stored);
					setSettings({ ...DEFAULT_REPORT_SETTINGS, ...parsed });
				}
			} catch (err) {
				console.error('Failed to parse report settings from localStorage:', err);
			}
		}
	}, []);

	const saveSettings = (
		newSettings: ReportSettings | ((prev: ReportSettings) => ReportSettings)
	) => {
		setSettings((prev) => {
			const resolvedSettings = typeof newSettings === 'function' ? newSettings(prev) : newSettings;
			if (typeof window !== 'undefined') {
				try {
					localStorage.setItem('rka_report_settings', JSON.stringify(resolvedSettings));
				} catch (err) {
					console.error('Failed to save report settings to localStorage:', err);
				}
			}
			return resolvedSettings;
		});
	};

	return (
		<ReportSettingsContext.Provider
			value={{ settings, saveSettings, openSetting: open, setOpenSetting: setOpen }}
		>
			{children}
		</ReportSettingsContext.Provider>
	);
};

export const useReportSettingsContext = () => {
	const context = useContext(ReportSettingsContext);
	if (context === undefined) {
		throw new Error('useReportSettingsContext must be used within a ReportSettingsProvider');
	}
	return context;
};
