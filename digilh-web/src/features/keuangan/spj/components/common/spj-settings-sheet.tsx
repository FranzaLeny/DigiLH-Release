'use client';

import { useEffect, useState } from 'react';

import { PegawaiField } from '@/features/umum/pegawai/components/common/field-pegawai';
import { Button } from '@/shared/components/ui/shadcn/button';
import { Input } from '@/shared/components/ui/shadcn/input';
import { Label } from '@/shared/components/ui/shadcn/label';
import { RadioGroup, RadioGroupItem } from '@/shared/components/ui/shadcn/radio-group';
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
import { DEFAULT_SPJ_SETTINGS } from '../../constants';
import type { SpjExcelSettings } from '../../types/excel';

const FONT_OPTIONS = [
	{ value: 'Arial', label: 'Arial' },
	{ value: 'Geist', label: 'Geist Sans' },
	{ value: 'Geist Mono', label: 'Geist Mono' },
	{ value: 'Times New Roman', label: 'Times New Roman' },
	{ value: 'Courier New,', label: 'Courier New' },
	{ value: 'Verdana', label: 'Verdana' },
	{ value: 'Tahoma', label: 'Tahoma' }
];

export type SpjSettingsSheetProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	settings: SpjExcelSettings;
	onApply: (settings: SpjExcelSettings) => void;
};

export const SpjSettingsSheet = ({
	open,
	onOpenChange,
	settings,
	onApply
}: SpjSettingsSheetProps) => {
	const [local, setLocal] = useState<SpjExcelSettings>(settings);

	useEffect(() => {
		if (open) {
			setLocal(settings);
		}
	}, [open, settings]);

	const handleApply = () => {
		onApply(local);
		onOpenChange(false);
	};

	const handleReset = () => {
		setLocal({ ...DEFAULT_SPJ_SETTINGS, tanggalTtd: new Date().toISOString().split('T')[0] });
	};

	const updateField = <K extends keyof SpjExcelSettings>(key: K, value: SpjExcelSettings[K]) => {
		setLocal((prev) => ({ ...prev, [key]: value }));
	};

	return (
		<Sheet onOpenChange={onOpenChange} open={open}>
			<SheetContent className='w-100 overflow-y-auto p-4 sm:max-w-100' side='right'>
				<SheetHeader className='pb-4'>
					<SheetTitle className='text-lg font-bold'>Pengaturan Cetak & Formula</SheetTitle>
					<SheetDescription>Atur parameter cetak dokumen dan formula export Excel SPJ</SheetDescription>
				</SheetHeader>

				<div className='space-y-5 py-4'>
					{/* Tanggal Tanda Tangan */}
					<div className='space-y-2'>
						<Label htmlFor='tanggalTtd'>Tanggal Tanda Tangan</Label>
						<Input
							id='tanggalTtd'
							onChange={(e) => updateField('tanggalTtd', e.target.value)}
							type='date'
							value={local.tanggalTtd ? local.tanggalTtd.split('T')[0] : ''}
						/>
					</div>

					<Separator />

					{/* Nama Daerah */}
					<div className='space-y-2'>
						<Label htmlFor='namaDaerah'>Nama Daerah</Label>
						<Input
							id='namaDaerah'
							onChange={(e) => updateField('namaDaerah', e.target.value.toUpperCase())}
							placeholder='Contoh: KABUPATEN LEMBATA'
							type='text'
							value={local.namaDaerah}
						/>
					</div>

					<Separator />

					{/* Font Typography */}
					<div className='grid grid-cols-2 gap-4'>
						<div className='space-y-2'>
							<Label htmlFor='fontSize'>Ukuran Font (pt)</Label>
							<Input
								id='fontSize'
								min={8}
								onChange={(e) => updateField('fontSize', Number.parseFloat(e.target.value) || 11)}
								step={0.5}
								type='number'
								value={local.fontSize}
							/>
						</div>
						<div className='space-y-2'>
							<Label htmlFor='fontFamily'>Jenis Font</Label>
							<Select
								onValueChange={(val) => updateField('fontFamily', val || 'Arial')}
								value={local.fontFamily}
							>
								<SelectTrigger id='fontFamily'>
									<SelectValue placeholder='Pilih Font' />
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
					</div>

					<Separator />

					{/* Margins */}
					<div className='space-y-2'>
						<Label>Margin Kertas (mm)</Label>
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
						<Label>Kerapatan Tabel & Spasi</Label>
						<div className='grid grid-cols-3 gap-2 pt-1'>
							<div className='space-y-1'>
								<Label className='text-muted-foreground text-xs' htmlFor='paddingVertical'>
									Padding Vertikal (px)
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
									Padding Horizontal (px)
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

					{/* Pengaturan Tanda Tangan */}
					<div className='space-y-4'>
						<Label className='font-semibold'>Pengaturan Tanda Tangan</Label>
						<div className='space-y-2'>
							<Label htmlFor='lokasiTtd'>Lokasi Tanda Tangan</Label>
							<Input
								id='lokasiTtd'
								onChange={(e) => updateField('lokasiTtd', e.target.value)}
								placeholder='Contoh: Lewoleba'
								type='text'
								value={local.lokasiTtd || ''}
							/>
						</div>
						<div className='space-y-2'>
							<Label htmlFor='jabatanKepalaSkpd'>Jabatan Kepala</Label>
							<Input
								id='jabatanKepalaSkpd'
								onChange={(e) => updateField('jabatanKepalaSkpd', e.target.value)}
								placeholder='Contoh: Kepala Dinas Lingkungan Hidup'
								type='text'
								value={local.jabatanKepalaSkpd || ''}
							/>
						</div>
						<div className='space-y-2'>
							<PegawaiField
								id='pegawaiTtd'
								label='Pilih Pegawai (Kepala)'
								onValueChange={(pegawai) => {
									if (pegawai && !Array.isArray(pegawai)) {
										updateField('kepalaSkpdPegawaiId', pegawai.id);
										updateField('namaKepalaSkpd', pegawai.nama);
										updateField('nipKepalaSkpd', pegawai.nip || '');
									} else {
										updateField('kepalaSkpdPegawaiId', '');
										updateField('namaKepalaSkpd', '');
										updateField('nipKepalaSkpd', '');
									}
								}}
								params={{ isTtd: 1 }}
							/>
						</div>
						<div className='grid grid-cols-2 gap-4'>
							<div className='space-y-2'>
								<Label htmlFor='namaKepalaSkpd'>Nama Kepala TTD</Label>
								<Input
									id='namaKepalaSkpd'
									onChange={(e) => updateField('namaKepalaSkpd', e.target.value)}
									type='text'
									value={local.namaKepalaSkpd || ''}
								/>
							</div>
							<div className='space-y-2'>
								<Label htmlFor='nipKepalaSkpd'>NIP Kepala TTD</Label>
								<Input
									id='nipKepalaSkpd'
									onChange={(e) => updateField('nipKepalaSkpd', e.target.value)}
									type='text'
									value={local.nipKepalaSkpd || ''}
								/>
							</div>
						</div>
					</div>

					<Separator />

					{/* Jenis Formula Excel */}
					<div className='space-y-2'>
						<Label>Jenis Formula Excel Export</Label>
						<RadioGroup
							className='flex flex-col gap-2 pt-1'
							onValueChange={(val) => updateField('excelFormulaType', val as 'sum' | 'subtotal')}
							value={local.excelFormulaType || 'subtotal'}
						>
							<div className='flex items-center space-x-2'>
								<RadioGroupItem id='formula-subtotal' value='subtotal' />
								<Label className='cursor-pointer text-sm font-normal' htmlFor='formula-subtotal'>
									SUBTOTAL (Dapat Difilter, otomatis mengecualikan sub-total)
								</Label>
							</div>
							<div className='flex items-center space-x-2'>
								<RadioGroupItem id='formula-sum' value='sum' />
								<Label className='cursor-pointer text-sm font-normal' htmlFor='formula-sum'>
									SUM (Hanya menjumlahkan 1 level di bawahnya)
								</Label>
							</div>
						</RadioGroup>
					</div>
				</div>

				<div className='mt-4 flex justify-end gap-2 border-t pt-6 pb-4'>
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
