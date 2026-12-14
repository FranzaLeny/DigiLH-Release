'use client';

import { RotateCcwIcon, SettingsIcon } from 'lucide-react';
import { useEffect, useState } from 'react';

import { SelectKopSurat } from '@/features/umum/kop-surat/components/common/field-kop-surat';
import { SelectPegawai } from '@/features/umum/pegawai/components/common/field-pegawai';
import { SelectField } from '@/shared/components/field/select';
import { Button } from '@/shared/components/ui/shadcn/button';
import { Checkbox } from '@/shared/components/ui/shadcn/checkbox';
import { Input } from '@/shared/components/ui/shadcn/input';
import { Label } from '@/shared/components/ui/shadcn/label';
import { Separator } from '@/shared/components/ui/shadcn/separator';
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetFooter,
	SheetHeader,
	SheetTitle
} from '@/shared/components/ui/shadcn/sheet';
import { Textarea } from '@/shared/components/ui/shadcn/textarea';
import { STATUS } from '@/shared/constants/status';
import { PAPER_SIZES, type PaperSizeKey } from '@/shared/utils/print-css';

export type SuratMasukPrintSettings = {
	paperSize: PaperSizeKey;
	kopSuratId: string | null;
	pegawaiId: string | null;
	onlyTtd: boolean;
	autoFit: boolean;
	fontFamily: string;
	fontSize: number;
	lineHeight: number;
	marginCm: number;
	paddingHorizontal: number;
	paddingVertical: number;
	zoom: number;
	namaPengantar: string;
	catatan: string;
	lokasiTtd: string;
};

export const DEFAULT_SURAT_MASUK_PRINT_SETTINGS: SuratMasukPrintSettings = {
	paperSize: 'a4',
	kopSuratId: null,
	pegawaiId: null,
	onlyTtd: true,
	autoFit: true,
	fontFamily: 'Arial, sans-serif',
	fontSize: 12,
	lineHeight: 1.5,
	marginCm: 1,
	paddingHorizontal: 2,
	paddingVertical: 1,
	zoom: 100,
	namaPengantar: '',
	catatan: '',
	lokasiTtd: 'Lewoleba'
};

const PAPER_SIZE_OPTIONS = (Object.keys(PAPER_SIZES) as PaperSizeKey[]).map((key) => ({
	value: key,
	label: PAPER_SIZES[key].label
}));

const FONT_OPTIONS = [
	{ value: 'Arial, sans-serif', label: 'Arial' },
	{ value: 'Times New Roman, serif', label: 'Times New Roman' },
	{ value: 'Geist, sans-serif', label: 'Geist Sans' },
	{ value: 'Courier New, monospace', label: 'Courier New' },
	{ value: 'Verdana, sans-serif', label: 'Verdana' },
	{ value: 'Tahoma, sans-serif', label: 'Tahoma' }
];

type PrintSettingsDialogProps = {
	skpdId: string;
	settings: SuratMasukPrintSettings;
	onApply: (next: SuratMasukPrintSettings) => void;
	mode?: 'disposisi' | 'tanda-terima';
	pegawaiLabel?: string;
};

const clampNumber = (val: number, min: number, max: number, fallback: number) => {
	if (Number.isNaN(val)) return fallback;
	return Math.min(max, Math.max(min, val));
};

export const PrintSettingsDialog = ({
	skpdId,
	settings,
	onApply,
	mode = 'disposisi',
	pegawaiLabel
}: PrintSettingsDialogProps) => {
	const [open, setOpen] = useState(false);
	const [local, setLocal] = useState<SuratMasukPrintSettings>(settings);

	useEffect(() => {
		if (open) {
			setLocal(settings);
		}
	}, [open, settings]);

	const updateField = <K extends keyof SuratMasukPrintSettings>(
		key: K,
		value: SuratMasukPrintSettings[K]
	) => {
		onApply({ ...local, [key]: value });
		// setLocal((prev) => ({ ...prev, [key]: value }));
	};

	const handleClose = () => {
		setOpen(false);
	};
	const handleReset = () => {
		setLocal(DEFAULT_SURAT_MASUK_PRINT_SETTINGS);
	};

	const resolvedPegawaiLabel =
		pegawaiLabel ??
		(mode === 'tanda-terima' ? 'Petugas Penerima (Override)' : 'Penandatangan Disposisi');

	return (
		<>
			<Button onClick={() => setOpen(true)} type='button' variant='outline'>
				<SettingsIcon className='mr-2 size-4' />
				Pengaturan Cetak
			</Button>

			<Sheet onOpenChange={setOpen} open={open}>
				<SheetContent className='w-full overflow-y-auto p-4 sm:max-w-md' side='right'>
					<SheetHeader className='pb-3'>
						<SheetTitle className='text-lg font-bold'>Pengaturan Cetak</SheetTitle>
						<SheetDescription>
							Sesuaikan ukuran kertas 1/2 halaman, tipografi, margin, dan kepadatan tabel
						</SheetDescription>
					</SheetHeader>

					<div className='space-y-4 py-2'>
						<SelectField
							items={PAPER_SIZE_OPTIONS}
							label='Ukuran Kertas (1/2 Halaman)'
							onValueChange={(item) => {
								if (item?.value) updateField('paperSize', item.value);
							}}
							value={local.paperSize}
						/>

						<SelectKopSurat
							label='Kop Surat'
							onChange={(id) => updateField('kopSuratId', id)}
							params={{ skpdId, status: STATUS.ACTIVE }}
							useDefault
							value={local.kopSuratId}
						/>

						<div className='space-y-2'>
							<SelectPegawai
								label={resolvedPegawaiLabel}
								onChange={(id) => updateField('pegawaiId', id)}
								params={{ status: STATUS.ACTIVE, isTtd: local.onlyTtd ? 1 : undefined }}
								value={local.pegawaiId}
							/>
						</div>
						<div className='space-y-1.5'>
							<Label htmlFor='lokasiTtd'>Lokasi</Label>
							<Input
								id='lokasiTtd'
								onChange={(e) => updateField('lokasiTtd', e.target.value)}
								placeholder='Contoh: Lewoleba'
								value={local.lokasiTtd}
							/>
						</div>
						{mode === 'tanda-terima' && (
							<>
								<Separator />
								<div className='space-y-3'>
									<div className='space-y-1.5'>
										<Label htmlFor='namaPengantar'>Nama Yang Menyerahkan (Opsional)</Label>
										<Input
											id='namaPengantar'
											onChange={(e) => updateField('namaPengantar', e.target.value)}
											placeholder='Kosongkan untuk isian manual saat cetak'
											value={local.namaPengantar}
										/>
									</div>
									<div className='space-y-1.5'>
										<Label htmlFor='catatanTandaTerima'>Catatan (Opsional)</Label>
										<Textarea
											id='catatanTandaTerima'
											onChange={(e) => updateField('catatan', e.target.value)}
											placeholder='Catatan tambahan tanda terima...'
											rows={2}
											value={local.catatan}
										/>
									</div>
								</div>
							</>
						)}

						<Separator />

						<div className='flex items-center justify-between gap-3 rounded-md border p-3'>
							<div className='space-y-0.5'>
								<Label className='text-sm font-medium' htmlFor='autoFitSwitch'>
									Auto-Fit 1/2 Kertas
								</Label>
								<p className='text-muted-foreground text-xs'>
									Menyesuaikan margin, spasi, font, dan zoom otomatis agar pas 1/2 kertas
								</p>
							</div>
							<Checkbox
								checked={local.autoFit}
								id='autoFitSwitch'
								onCheckedChange={(checked) => updateField('autoFit', Boolean(checked))}
							/>
						</div>

						<SelectField
							items={FONT_OPTIONS}
							label='Jenis Font'
							onValueChange={(item) => {
								if (item?.value) updateField('fontFamily', item.value);
							}}
							value={local.fontFamily}
						/>

						<div className='grid grid-cols-2 gap-3'>
							<div className='space-y-1.5'>
								<Label htmlFor='fontSize'>Ukuran Font (pt)</Label>
								<Input
									disabled={local.autoFit}
									id='fontSize'
									max={12}
									min={10}
									onChange={(e) =>
										updateField('fontSize', clampNumber(Number.parseFloat(e.target.value), 10, 12, 12))
									}
									step={0.25}
									type='number'
									value={local.fontSize}
								/>
							</div>
							<div className='space-y-1.5'>
								<Label htmlFor='lineHeight'>Spasi Baris</Label>
								<Input
									disabled={local.autoFit}
									id='lineHeight'
									max={1.5}
									min={1.0}
									onChange={(e) =>
										updateField('lineHeight', clampNumber(Number.parseFloat(e.target.value), 1.0, 1.5, 1.5))
									}
									step={0.1}
									type='number'
									value={local.lineHeight}
								/>
							</div>
							<div className='space-y-1.5'>
								<Label htmlFor='marginCm'>Margin Kertas (cm)</Label>
								<Input
									disabled={local.autoFit}
									id='marginCm'
									max={1.5}
									min={1.0}
									onChange={(e) =>
										updateField('marginCm', clampNumber(Number.parseFloat(e.target.value), 1.0, 1.5, 1.5))
									}
									step={0.1}
									type='number'
									value={local.marginCm}
								/>
							</div>
							<div className='space-y-1.5'>
								<Label htmlFor='zoomPrint'>Zoom (%)</Label>
								<Input
									disabled={local.autoFit}
									id='zoomPrint'
									max={100}
									min={1}
									onChange={(e) =>
										updateField('zoom', clampNumber(Number.parseInt(e.target.value, 10), 1, 100, 100))
									}
									step={1}
									type='number'
									value={local.zoom}
								/>
							</div>
						</div>

						<div className='grid grid-cols-2 gap-3'>
							<div className='space-y-1.5'>
								<Label htmlFor='paddingHorizontal'>Padding X (px)</Label>
								<Input
									id='paddingHorizontal'
									max={24}
									min={0}
									onChange={(e) =>
										updateField(
											'paddingHorizontal',
											clampNumber(Number.parseInt(e.target.value, 10), 0, 24, 6)
										)
									}
									step={1}
									type='number'
									value={local.paddingHorizontal}
								/>
							</div>
							<div className='space-y-1.5'>
								<Label htmlFor='paddingVertical'>Padding Y (px)</Label>
								<Input
									id='paddingVertical'
									max={24}
									min={0}
									onChange={(e) =>
										updateField('paddingVertical', clampNumber(Number.parseInt(e.target.value, 10), 0, 24, 4))
									}
									step={1}
									type='number'
									value={local.paddingVertical}
								/>
							</div>
						</div>
					</div>

					<SheetFooter className='flex-row justify-between gap-2 pt-4'>
						<Button onClick={handleReset} type='button' variant='outline'>
							<RotateCcwIcon className='mr-2 size-4' />
							Reset
						</Button>
						<Button onClick={handleClose} type='button'>
							Tutup
						</Button>
					</SheetFooter>
				</SheetContent>
			</Sheet>
		</>
	);
};
