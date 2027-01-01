import { AlertTriangle, Printer, RotateCcw } from 'lucide-react';

import { NumberField } from '@/shared/components/field/number';
import { SelectField } from '@/shared/components/field/select';
import { Button } from '@/shared/components/ui/shadcn/button';
import { Checkbox } from '@/shared/components/ui/shadcn/checkbox';
import { Label } from '@/shared/components/ui/shadcn/label';
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle
} from '@/shared/components/ui/shadcn/sheet';
import type { AutoFitResult } from '@/shared/utils/auto-fit-print';
import { PAPER_SIZE_OPTIONS, PAPER_SIZES, type PaperSizeKey } from '@/shared/utils/print-css';

export const FONT_FAMILIES = [
	{ value: 'arial', label: 'Arial' },
	{ value: 'arial narrow', label: 'Arial Narrow' },
	{ value: 'bookman old style', label: 'Bookman Old Style' },
	{ value: 'times new roman', label: 'Times New Roman' },
	{ value: 'default', label: 'Default' }
];

export type MarginConfig = { top: number; bottom: number; left: number; right: number };
export type PageTabs = 'info' | 'spt' | 'spd' | 'belakang';

export const MARGIN_CONFIG: MarginConfig = { top: 1.5, bottom: 1.5, left: 1.5, right: 1.5 };

type PreviewPrintSettingsSheetProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	autoFitEnabled: boolean;
	autoFitResult?: AutoFitResult;
	onToggleAutoFit: (checked: boolean) => void;
	paperSize: PaperSizeKey;
	onPaperSizeChange: (val: PaperSizeKey) => void;
	fontFamily: string | null;
	onFontFamilyChange: (val: string | null) => void;
	scale: number | null;
	onScaleChange: (val: number | null) => void;
	lineHeight: number | null;
	onLineHeightChange: (val: number | null) => void;
	fontSize: number | null;
	onFontSizeChange: (val: number | null) => void;
	tabActive: PageTabs;
	margin: MarginConfig;
	onUpdateMargin: (field: keyof MarginConfig, val: number | null) => void;
	onResetMargins: () => void;
	onPrint: () => void;
};

export const PreviewPrintSettingsSheet = ({
	open,
	onOpenChange,
	autoFitEnabled,
	autoFitResult,
	onToggleAutoFit,
	paperSize,
	onPaperSizeChange,
	fontFamily,
	onFontFamilyChange,
	scale,
	onScaleChange,
	lineHeight,
	onLineHeightChange,
	fontSize,
	onFontSizeChange,
	tabActive,
	margin,
	onUpdateMargin,
	onResetMargins,
	onPrint
}: PreviewPrintSettingsSheetProps) => {
	const currentPaperDimension = PAPER_SIZES[paperSize] || PAPER_SIZES.a4;

	return (
		<Sheet modal={false} onOpenChange={onOpenChange} open={open}>
			<SheetContent
				className='card m-0 overflow-auto p-0 md:max-w-md print:hidden'
				showOverlay={false}
				side='left'
			>
				<SheetHeader className='border-b p-4 pb-3'>
					<SheetTitle>Pengaturan Cetak</SheetTitle>
					<SheetDescription>
						Sesuaikan ukuran kertas, tata letak, dan margin dokumen sebelum dicetak.
					</SheetDescription>
				</SheetHeader>
				<div className='form-content *:min-w-full'>
					<div className='border-border bg-muted/40 flex flex-col gap-2 rounded-lg border p-3'>
						<div className='flex items-center gap-2'>
							<Checkbox
								checked={autoFitEnabled}
								id='auto-fit-toggle'
								onCheckedChange={(checked) => onToggleAutoFit(!!checked)}
							/>
							<Label className='cursor-pointer text-sm font-medium' htmlFor='auto-fit-toggle'>
								Otomatis sesuaikan ke 1 halaman {currentPaperDimension.label.split(' ')[0]}
							</Label>
						</div>
						<p className='text-muted-foreground text-xs'>
							{autoFitEnabled
								? `Spasi baris, ukuran huruf, dan zoom disesuaikan otomatis agar dokumen pas dalam 1 halaman (${currentPaperDimension.label}).`
								: 'Mode manual aktif. Anda dapat mengatur zoom, spasi baris, dan ukuran font secara manual.'}
						</p>
						{autoFitEnabled && autoFitResult && !autoFitResult.fitted && (
							<div className='border-destructive/20 bg-destructive/10 text-destructive flex items-start gap-1.5 rounded-md border p-2 text-xs'>
								<AlertTriangle className='mt-0.5 size-3.5 shrink-0' />
								<span>
									Konten terlalu banyak untuk dimuat dalam 1 halaman{' '}
									{currentPaperDimension.label.split(' ')[0]} (zoom minimum 60% tercapai). Disarankan
									mengurangi jumlah pelaksana atau dasar surat.
								</span>
							</div>
						)}
					</div>

					<div>
						<div className='flex items-center justify-between'>
							<h4 className='text-sm font-semibold'>Kertas & Tipografi</h4>
							{autoFitEnabled && (
								<span className='bg-primary/10 text-primary rounded px-1.5 py-0.5 text-[10px] font-medium'>
									Otomatis
								</span>
							)}
						</div>
						<div className='mt-2 flex h-fit flex-wrap items-start justify-start gap-4 *:min-w-[calc(50%-var(--spacing)*4)] *:flex-1'>
							<SelectField
								className='min-w-full!'
								items={PAPER_SIZE_OPTIONS}
								label='Ukuran Kertas'
								onValueChange={(val) => {
									if (val?.value) onPaperSizeChange(val.value as PaperSizeKey);
								}}
								value={paperSize}
							/>
							<SelectField
								items={FONT_FAMILIES}
								label='Jenis Huruf'
								onValueChange={(val) => onFontFamilyChange(val?.value || null)}
								value={fontFamily}
							/>
							<NumberField
								disabled={autoFitEnabled}
								label={`Perbesar (%) ${autoFitEnabled ? '(Auto)' : ''}`}
								max={150}
								min={50}
								onValueChange={onScaleChange}
								step={1}
								value={scale}
							/>
							<NumberField
								disabled={autoFitEnabled}
								label={`Spasi ${autoFitEnabled ? '(Auto)' : ''}`}
								max={2}
								min={1.0}
								onValueChange={onLineHeightChange}
								step={0.05}
								value={lineHeight}
							/>
							<NumberField
								disabled={autoFitEnabled}
								label={`Ukuran Huruf ${autoFitEnabled ? '(Auto)' : ''}`}
								max={14}
								min={9}
								onValueChange={onFontSizeChange}
								step={0.5}
								value={fontSize}
							/>
						</div>
					</div>

					<div className='border-t pt-4'>
						<div className='flex items-center justify-between'>
							<h4 className='text-sm font-semibold'>
								Margin Kertas (cm){' '}
								<span className='text-muted-foreground text-xs font-normal'>
									({tabActive === 'spt' ? 'Surat Tugas' : tabActive === 'spd' ? 'SPD Depan' : 'SPD Belakang'}
									)
								</span>
							</h4>
							<Button
								className='text-muted-foreground hover:text-foreground h-7 px-2 text-xs'
								onClick={onResetMargins}
								size='sm'
								type='button'
								variant='ghost'
							>
								<RotateCcw className='mr-1 size-3' />
								Reset
							</Button>
						</div>

						<div className='mt-3 grid grid-cols-2 gap-3'>
							<NumberField
								label='Atas (cm)'
								max={10}
								min={0}
								onValueChange={(val) => onUpdateMargin('top', val)}
								step={0.1}
								value={margin?.top ?? 1.5}
							/>
							<NumberField
								label='Bawah (cm)'
								max={10}
								min={0}
								onValueChange={(val) => onUpdateMargin('bottom', val)}
								step={0.1}
								value={margin?.bottom ?? 1.5}
							/>
							<NumberField
								label='Kiri (cm)'
								max={10}
								min={0}
								onValueChange={(val) => onUpdateMargin('left', val)}
								step={0.1}
								value={margin?.left ?? 1.5}
							/>
							<NumberField
								label='Kanan (cm)'
								max={10}
								min={0}
								onValueChange={(val) => onUpdateMargin('right', val)}
								step={0.1}
								value={margin?.right ?? 1.5}
							/>
						</div>
					</div>
				</div>
				<div className='form-actions border-t p-4'>
					<Button className='w-full' onClick={onPrint}>
						<Printer className='size-3' />
						Cetak Sekarang
					</Button>
				</div>
			</SheetContent>
		</Sheet>
	);
};
