'use client';

import { RotateCcwIcon, SettingsIcon } from 'lucide-react';
import { useEffect, useState } from 'react';

import { SelectKopSurat } from '@/features/umum/kop-surat/components/common/field-kop-surat';
import { SelectField } from '@/shared/components/field/select';
import { Button } from '@/shared/components/ui/shadcn/button';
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
import { STATUS } from '@/shared/constants/status';
import { PAPER_SIZES, type PaperSizeKey } from '@/shared/utils/print-css';

export type SuratPengantarPrintSettings = {
	paperSize: PaperSizeKey;
	kopSuratId: string | null;
	fontFamily: string;
	fontSize: number;
	lineHeight: number;
	marginTopCm: number;
	marginBottomCm: number;
	marginLeftCm: number;
	marginRightCm: number;
	zoom: number;
};

export const DEFAULT_SURAT_PENGANTAR_PRINT_SETTINGS: SuratPengantarPrintSettings = {
	paperSize: 'a4',
	kopSuratId: null,
	fontFamily: 'Arial, sans-serif',
	fontSize: 12,
	lineHeight: 1.25,
	marginTopCm: 2,
	marginBottomCm: 2,
	marginLeftCm: 3,
	marginRightCm: 2,
	zoom: 100
};

const PAPER_SIZE_OPTIONS = (Object.keys(PAPER_SIZES) as PaperSizeKey[]).map((key) => ({
	value: key,
	label: PAPER_SIZES[key].label
}));

const FONT_OPTIONS = [
	{ value: 'Arial, sans-serif', label: 'Arial (Standar Permendagri 1/2023)' },
	{ value: 'Times New Roman, serif', label: 'Times New Roman' },
	{ value: 'Tahoma, sans-serif', label: 'Tahoma' },
	{ value: 'Verdana, sans-serif', label: 'Verdana' }
];

const clampNumber = (val: number, min: number, max: number, fallback: number) => {
	if (Number.isNaN(val)) return fallback;
	return Math.min(max, Math.max(min, val));
};

type PrintSettingsDialogProps = {
	skpdId: string;
	settings: SuratPengantarPrintSettings;
	onApply: (next: SuratPengantarPrintSettings) => void;
};

export const PrintSettingsDialog = ({ skpdId, settings, onApply }: PrintSettingsDialogProps) => {
	const [open, setOpen] = useState(false);
	const [local, setLocal] = useState<SuratPengantarPrintSettings>(settings);

	useEffect(() => {
		if (open) setLocal(settings);
	}, [open, settings]);

	const updateField = <K extends keyof SuratPengantarPrintSettings>(
		key: K,
		value: SuratPengantarPrintSettings[K]
	) => {
		const next = { ...local, [key]: value };
		setLocal(next);
		onApply(next);
	};

	const handleReset = () => {
		setLocal(DEFAULT_SURAT_PENGANTAR_PRINT_SETTINGS);
		onApply(DEFAULT_SURAT_PENGANTAR_PRINT_SETTINGS);
	};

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
							Default mengikuti Permendagri Nomor 1 Tahun 2023 (A4, Arial 12 pt, margin kiri 3 cm).
						</SheetDescription>
					</SheetHeader>

					<div className='space-y-4 py-2'>
						<SelectField
							items={PAPER_SIZE_OPTIONS}
							label='Ukuran Kertas'
							onValueChange={(item) => {
								if (item?.value) updateField('paperSize', item.value);
							}}
							value={local.paperSize}
						/>

						<SelectKopSurat
							label='Kop Surat (Override)'
							onChange={(id) => updateField('kopSuratId', id)}
							params={{ skpdId, status: STATUS.ACTIVE }}
							useDefault={false}
							value={local.kopSuratId}
						/>

						<SelectField
							items={FONT_OPTIONS}
							label='Jenis Font'
							onValueChange={(item) => {
								if (item?.value) updateField('fontFamily', item.value);
							}}
							value={local.fontFamily}
						/>

						<Separator />

						<div className='grid grid-cols-2 gap-3'>
							<div className='space-y-1.5'>
								<Label htmlFor='spFontSize'>Ukuran Font (pt)</Label>
								<Input
									id='spFontSize'
									max={14}
									min={9}
									onChange={(e) =>
										updateField('fontSize', clampNumber(Number.parseFloat(e.target.value), 9, 14, 12))
									}
									step={0.5}
									type='number'
									value={local.fontSize}
								/>
							</div>
							<div className='space-y-1.5'>
								<Label htmlFor='spLineHeight'>Spasi Baris</Label>
								<Input
									id='spLineHeight'
									max={2}
									min={1}
									onChange={(e) =>
										updateField('lineHeight', clampNumber(Number.parseFloat(e.target.value), 1, 2, 1.25))
									}
									step={0.05}
									type='number'
									value={local.lineHeight}
								/>
							</div>
							<div className='space-y-1.5'>
								<Label htmlFor='spMarginTop'>Margin Atas (cm)</Label>
								<Input
									id='spMarginTop'
									max={5}
									min={0.5}
									onChange={(e) =>
										updateField('marginTopCm', clampNumber(Number.parseFloat(e.target.value), 0.5, 5, 2))
									}
									step={0.1}
									type='number'
									value={local.marginTopCm}
								/>
							</div>
							<div className='space-y-1.5'>
								<Label htmlFor='spMarginBottom'>Margin Bawah (cm)</Label>
								<Input
									id='spMarginBottom'
									max={5}
									min={0.5}
									onChange={(e) =>
										updateField('marginBottomCm', clampNumber(Number.parseFloat(e.target.value), 0.5, 5, 2))
									}
									step={0.1}
									type='number'
									value={local.marginBottomCm}
								/>
							</div>
							<div className='space-y-1.5'>
								<Label htmlFor='spMarginLeft'>Margin Kiri (cm)</Label>
								<Input
									id='spMarginLeft'
									max={5}
									min={0.5}
									onChange={(e) =>
										updateField('marginLeftCm', clampNumber(Number.parseFloat(e.target.value), 0.5, 5, 3))
									}
									step={0.1}
									type='number'
									value={local.marginLeftCm}
								/>
							</div>
							<div className='space-y-1.5'>
								<Label htmlFor='spMarginRight'>Margin Kanan (cm)</Label>
								<Input
									id='spMarginRight'
									max={5}
									min={0.5}
									onChange={(e) =>
										updateField('marginRightCm', clampNumber(Number.parseFloat(e.target.value), 0.5, 5, 2))
									}
									step={0.1}
									type='number'
									value={local.marginRightCm}
								/>
							</div>
							<div className='col-span-2 space-y-1.5'>
								<Label htmlFor='spZoom'>Skala / Zoom (%)</Label>
								<Input
									id='spZoom'
									max={120}
									min={50}
									onChange={(e) =>
										updateField('zoom', clampNumber(Number.parseInt(e.target.value, 10), 50, 120, 100))
									}
									step={1}
									type='number'
									value={local.zoom}
								/>
							</div>
						</div>
					</div>

					<SheetFooter className='flex-row justify-between gap-2 pt-4'>
						<Button onClick={handleReset} type='button' variant='outline'>
							<RotateCcwIcon className='mr-2 size-4' />
							Reset Default
						</Button>
						<Button onClick={() => setOpen(false)} type='button'>
							Tutup
						</Button>
					</SheetFooter>
				</SheetContent>
			</Sheet>
		</>
	);
};
