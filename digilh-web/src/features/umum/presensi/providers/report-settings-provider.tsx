'use client';

import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';

import { PegawaiField } from '@/features/umum/pegawai/components/common/field-pegawai';
import { Button } from '@/shared/components/ui/shadcn/button';
import { Checkbox } from '@/shared/components/ui/shadcn/checkbox';
import { Input } from '@/shared/components/ui/shadcn/input';
import { Label } from '@/shared/components/ui/shadcn/label';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue
} from '@/shared/components/ui/shadcn/select';
import { Separator } from '@/shared/components/ui/shadcn/separator';
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle
} from '@/shared/components/ui/shadcn/sheet';

export type PresensiReportSettings = {
	fontSize: number;
	fontFamily: string;
	marginTop: number;
	marginBottom: number;
	marginLeft: number;
	marginRight: number;
	lineHeight: number;
	paddingVertical: number;
	paddingHorizontal: number;
	tanggalTtd: string;
	lokasiTtd: string;
	namaPembuat: string;
	nipPembuat: string;
	jabatanPembuat: string;
	namaKepala: string;
	nipKepala: string;
	jabatanKepala: string;
	showTtd: boolean;
};

export const DEFAULT_PRESENSI_REPORT_SETTINGS: PresensiReportSettings = {
	fontSize: 9,
	fontFamily: 'Arial, sans-serif',
	marginTop: 10,
	marginBottom: 10,
	marginLeft: 10,
	marginRight: 10,
	lineHeight: 1.15,
	paddingVertical: 4,
	paddingHorizontal: 6,
	tanggalTtd: new Date().toISOString().split('T')[0],
	lokasiTtd: 'Lewoleba',
	namaPembuat: '',
	nipPembuat: '',
	jabatanPembuat: 'Kepala Sub Bagian Umum dan Kepegawaian',
	namaKepala: '',
	nipKepala: '',
	jabatanKepala: 'Kepala Dinas',
	showTtd: true
};

type ReportSettingsContextType = {
	settings: PresensiReportSettings;
	openSetting: boolean;
	setOpenSetting: React.Dispatch<React.SetStateAction<boolean>>;
	saveSettings: (
		newSettings: PresensiReportSettings | ((prev: PresensiReportSettings) => PresensiReportSettings)
	) => void;
};

const ReportSettingsContext = createContext<ReportSettingsContextType | undefined>(undefined);

export const ReportSettingsProvider = ({ children }: { children: ReactNode }) => {
	const [open, setOpen] = useState(false);
	const [settings, setSettings] = useState<PresensiReportSettings>(DEFAULT_PRESENSI_REPORT_SETTINGS);

	useEffect(() => {
		if (typeof window !== 'undefined') {
			try {
				const stored = localStorage.getItem('presensi_report_settings');
				if (stored) {
					const parsed = JSON.parse(stored);
					setSettings({ ...DEFAULT_PRESENSI_REPORT_SETTINGS, ...parsed });
				}
			} catch (err) {
				console.error('Failed to parse presensi report settings from localStorage:', err);
			}
		}
	}, []);

	const saveSettings = (
		newSettings: PresensiReportSettings | ((prev: PresensiReportSettings) => PresensiReportSettings)
	) => {
		setSettings((prev) => {
			const resolvedSettings = typeof newSettings === 'function' ? newSettings(prev) : newSettings;
			if (typeof window !== 'undefined') {
				try {
					localStorage.setItem('presensi_report_settings', JSON.stringify(resolvedSettings));
				} catch (err) {
					console.error('Failed to save presensi report settings to localStorage:', err);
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

const FONT_OPTIONS = [
	{ value: 'Arial, sans-serif', label: 'Arial' },
	{ value: 'Geist, sans-serif', label: 'Geist Sans' },
	{ value: 'Geist Mono, monospace', label: 'Geist Mono' },
	{ value: '"Times New Roman", serif', label: 'Times New Roman' },
	{ value: '"Courier New", monospace', label: 'Courier New' },
	{ value: 'Verdana, sans-serif', label: 'Verdana' },
	{ value: 'Tahoma, sans-serif', label: 'Tahoma' }
];

export const PresensiReportSettingsSheet = () => {
	const { settings, saveSettings, setOpenSetting, openSetting } = useReportSettingsContext();

	const [local, setLocal] = useState<PresensiReportSettings>(settings);

	useEffect(() => {
		if (openSetting) {
			setLocal(settings);
		}
	}, [openSetting, settings]);

	const handleApply = () => {
		saveSettings(local);
		setOpenSetting(false);
	};

	const handleReset = () => {
		setLocal({
			...DEFAULT_PRESENSI_REPORT_SETTINGS,
			tanggalTtd: new Date().toISOString().split('T')[0]
		});
	};

	const updateField = <K extends keyof PresensiReportSettings>(
		key: K,
		value: PresensiReportSettings[K]
	) => {
		setLocal((prev) => ({ ...prev, [key]: value }));
	};

	return (
		<Sheet onOpenChange={setOpenSetting} open={openSetting}>
			<SheetContent className='space-y-4 overflow-auto backdrop-blur-none' side='right'>
				<SheetHeader className='flex-none px-4'>
					<SheetTitle className='text-lg font-bold'>Pengaturan Laporan Presensi</SheetTitle>
					<SheetDescription>Atur parameter tampilan dan cetak laporan presensi</SheetDescription>
				</SheetHeader>

				<div className='space-y-4 px-4'>
					{/* Font Typography */}
					<div className='space-y-4'>
						<Label className='font-semibold'>Typography & Font</Label>
						<div className='flex flex-col gap-4'>
							<div className='space-y-2'>
								<Label htmlFor='fontFamily'>Jenis Font</Label>
								<Select
									onValueChange={(val) => updateField('fontFamily', val ?? 'Arial, sans-serif')}
									value={local.fontFamily}
								>
									<SelectTrigger id='fontFamily'>
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										{FONT_OPTIONS.map((opt) => (
											<SelectItem key={opt.value} value={opt.value}>
												{opt.label}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
							<div className='space-y-2'>
								<Label htmlFor='fontSize'>Ukuran Font (pt)</Label>
								<Input
									id='fontSize'
									max={16}
									min={6}
									onChange={(e) => updateField('fontSize', Number.parseFloat(e.target.value) || 9)}
									step={0.5}
									type='number'
									value={local.fontSize}
								/>
							</div>
						</div>
					</div>

					<Separator />

					{/* Margins */}
					<div className='space-y-2'>
						<Label className='font-semibold'>Margin Kertas (mm)</Label>
						<div className='grid grid-cols-2 gap-2 pt-1'>
							<div className='flex items-center gap-2'>
								<Label className='text-muted-foreground w-12 text-xs' htmlFor='marginTop'>
									Atas
								</Label>
								<Input
									className='h-8'
									id='marginTop'
									min={0}
									onChange={(e) => updateField('marginTop', Number.parseInt(e.target.value, 10) || 0)}
									type='number'
									value={local.marginTop}
								/>
							</div>
							<div className='flex items-center gap-2'>
								<Label className='text-muted-foreground w-12 text-xs' htmlFor='marginBottom'>
									Bawah
								</Label>
								<Input
									className='h-8'
									id='marginBottom'
									min={0}
									onChange={(e) => updateField('marginBottom', Number.parseInt(e.target.value, 10) || 0)}
									type='number'
									value={local.marginBottom}
								/>
							</div>
							<div className='flex items-center gap-2'>
								<Label className='text-muted-foreground w-12 text-xs' htmlFor='marginLeft'>
									Kiri
								</Label>
								<Input
									className='h-8'
									id='marginLeft'
									min={0}
									onChange={(e) => updateField('marginLeft', Number.parseInt(e.target.value, 10) || 0)}
									type='number'
									value={local.marginLeft}
								/>
							</div>
							<div className='flex items-center gap-2'>
								<Label className='text-muted-foreground w-12 text-xs' htmlFor='marginRight'>
									Kanan
								</Label>
								<Input
									className='h-8'
									id='marginRight'
									min={0}
									onChange={(e) => updateField('marginRight', Number.parseInt(e.target.value, 10) || 0)}
									type='number'
									value={local.marginRight}
								/>
							</div>
						</div>
					</div>

					<Separator />

					{/* Kerapatan Tabel */}
					<div className='space-y-2'>
						<Label className='font-semibold'>Kerapatan Tabel & Spasi</Label>
						<div className='grid grid-cols-3 gap-2 pt-1'>
							<div className='space-y-1'>
								<Label className='text-muted-foreground text-xs' htmlFor='paddingVertical'>
									Pad Vertikal (px)
								</Label>
								<Input
									className='h-8'
									id='paddingVertical'
									min={0}
									onChange={(e) => updateField('paddingVertical', Number.parseInt(e.target.value, 10) || 0)}
									type='number'
									value={local.paddingVertical}
								/>
							</div>
							<div className='space-y-1'>
								<Label className='text-muted-foreground text-xs' htmlFor='paddingHorizontal'>
									Pad Horiz (px)
								</Label>
								<Input
									className='h-8'
									id='paddingHorizontal'
									min={0}
									onChange={(e) =>
										updateField('paddingHorizontal', Number.parseInt(e.target.value, 10) || 0)
									}
									type='number'
									value={local.paddingHorizontal}
								/>
							</div>
							<div className='space-y-1'>
								<Label className='text-muted-foreground text-xs' htmlFor='lineHeight'>
									Spasi Baris
								</Label>
								<Input
									className='h-8'
									id='lineHeight'
									min={0.5}
									onChange={(e) => updateField('lineHeight', Number.parseFloat(e.target.value) || 1)}
									step={0.05}
									type='number'
									value={local.lineHeight}
								/>
							</div>
						</div>
					</div>

					<Separator />

					<div className='space-y-4'>
						<Label className='font-semibold'>Informasi Penandatanganan</Label>
						<div className='flex flex-col gap-4'>
							<div className='space-y-2'>
								<Label htmlFor='lokasiTtd'>Tempat / Lokasi</Label>
								<Input
									id='lokasiTtd'
									onChange={(e) => updateField('lokasiTtd', e.target.value)}
									placeholder='Contoh: Lewoleba'
									type='text'
									value={local.lokasiTtd}
								/>
							</div>
							<div className='space-y-2'>
								<Label htmlFor='tanggalTtd'>Tanggal Laporan</Label>
								<Input
									id='tanggalTtd'
									onChange={(e) => updateField('tanggalTtd', e.target.value)}
									type='date'
									value={local.tanggalTtd}
								/>
							</div>
						</div>
					</div>

					<Separator />

					{/* Pembuat Laporan (Kanan) */}
					<div className='space-y-4'>
						<div className='flex items-center justify-between'>
							<Label className='font-semibold'>Pembuat Laporan (Kanan)</Label>
							<Checkbox
								checked={local.showTtd}
								id='showTtd'
								onCheckedChange={(checked) => updateField('showTtd', !!checked)}
							/>
						</div>

						{local.showTtd && (
							<div className='flex flex-col gap-4'>
								<div className='space-y-2'>
									<Label htmlFor='jabatanPembuat'>Jabatan Pembuat</Label>
									<Input
										id='jabatanPembuat'
										onChange={(e) => updateField('jabatanPembuat', e.target.value)}
										type='text'
										value={local.jabatanPembuat}
									/>
								</div>
								<div className='space-y-2'>
									<PegawaiField
										id='pegawaiPembuat'
										label='Pilih Pegawai Pembuat'
										onValueChange={(pegawai) => {
											if (pegawai && !Array.isArray(pegawai)) {
												updateField('namaPembuat', pegawai.nama);
												updateField('nipPembuat', pegawai.nip || '');
												if (pegawai.jabatan) updateField('jabatanPembuat', pegawai.jabatan);
											} else {
												updateField('namaPembuat', '');
												updateField('nipPembuat', '');
												updateField('jabatanPembuat', '');
											}
										}}
									/>
								</div>
								<div className='space-y-2'>
									<Label htmlFor='namaPembuat'>Nama Pembuat</Label>
									<Input
										id='namaPembuat'
										onChange={(e) => updateField('namaPembuat', e.target.value)}
										type='text'
										value={local.namaPembuat}
									/>
								</div>
								<div className='space-y-2'>
									<Label htmlFor='nipPembuat'>NIP Pembuat</Label>
									<Input
										id='nipPembuat'
										onChange={(e) => updateField('nipPembuat', e.target.value)}
										type='text'
										value={local.nipPembuat}
									/>
								</div>
							</div>
						)}
					</div>

					<Separator />

					<div className='space-y-4'>
						<Label className='font-semibold'>Atasan / Mengetahui (Kiri)</Label>
						<div className='flex flex-col gap-4'>
							<div className='space-y-2'>
								<Label htmlFor='jabatanKepala'>Jabatan Atasan</Label>
								<Input
									id='jabatanKepala'
									onChange={(e) => updateField('jabatanKepala', e.target.value)}
									type='text'
									value={local.jabatanKepala}
								/>
							</div>
							<div className='space-y-2'>
								<PegawaiField
									id='pegawaiKepala'
									label='Pilih Pegawai Atasan'
									onValueChange={(pegawai) => {
										if (pegawai && !Array.isArray(pegawai)) {
											updateField('namaKepala', pegawai.nama);
											updateField('nipKepala', pegawai.nip || '');
											if (pegawai.jabatan) updateField('jabatanKepala', pegawai.jabatan);
										} else {
											updateField('namaKepala', '');
											updateField('nipKepala', '');
											updateField('jabatanKepala', '');
										}
									}}
								/>
							</div>
							<div className='space-y-2'>
								<Label htmlFor='namaKepala'>Nama Atasan</Label>
								<Input
									id='namaKepala'
									onChange={(e) => updateField('namaKepala', e.target.value)}
									type='text'
									value={local.namaKepala}
								/>
							</div>
							<div className='space-y-2'>
								<Label htmlFor='nipKepala'>NIP Atasan</Label>
								<Input
									id='nipKepala'
									onChange={(e) => updateField('nipKepala', e.target.value)}
									type='text'
									value={local.nipKepala}
								/>
							</div>
						</div>
					</div>
				</div>
				<div className='sticky bottom-0 flex justify-end gap-2 border-t p-4 backdrop-blur-sm'>
					<Button className='cursor-pointer' onClick={handleReset} variant='outline'>
						Reset Default
					</Button>
					<Button className='cursor-pointer' onClick={handleApply}>
						Terapkan
					</Button>
				</div>
			</SheetContent>
		</Sheet>
	);
};
