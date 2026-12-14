'use client';

import { CheckCircle2Icon, FlaskConicalIcon } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

import { SelectMetode } from '@/features/layanan/lab-parameter/components/common/field-metode';
import { SelectParameter } from '@/features/layanan/lab-parameter/components/common/field-parameter';
import type {
	LabMetodeParameterItem,
	LabParameterListItem
} from '@/features/layanan/lab-parameter/types';
import { Badge } from '@/shared/components/ui/shadcn/badge';
import { Button } from '@/shared/components/ui/shadcn/button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle
} from '@/shared/components/ui/shadcn/dialog';
import { Label } from '@/shared/components/ui/shadcn/label';
import { formatCurrency } from '@/shared/utils/number';
import type { InputParameterItemSchema } from '../../schema';

type ParameterPermohonanModalProps = {
	isOpen: boolean;
	onClose: () => void;
	onAdd: (item: InputParameterItemSchema) => void;
};

export const ParameterPermohonanModal = ({
	isOpen,
	onClose,
	onAdd
}: ParameterPermohonanModalProps) => {
	const [selectedParamId, setSelectedParamId] = useState<string>('');
	const [selectedParam, setSelectedParam] = useState<LabParameterListItem | null>(null);

	const [selectedMetodeId, setSelectedMetodeId] = useState<string>('');
	const [selectedMetode, setSelectedMetode] = useState<LabMetodeParameterItem | null>(null);

	const availableMethods: LabMetodeParameterItem[] = useMemo(() => {
		return selectedParam?.metode ?? [];
	}, [selectedParam]);

	// Reset state when opening
	useEffect(() => {
		if (isOpen) {
			setSelectedParamId('');
			setSelectedParam(null);
			setSelectedMetodeId('');
			setSelectedMetode(null);
		}
	}, [isOpen]);

	// When param changes, auto-select first method
	const handleParamChange = (param?: LabParameterListItem | null) => {
		if (param && !Array.isArray(param)) {
			setSelectedParamId(param.id);
			setSelectedParam(param);
			const firstMethod = param.metode?.[0];
			if (firstMethod) {
				setSelectedMetodeId(firstMethod.id);
				setSelectedMetode(firstMethod);
			} else {
				setSelectedMetodeId('');
				setSelectedMetode(null);
			}
		} else {
			setSelectedParamId('');
			setSelectedParam(null);
			setSelectedMetodeId('');
			setSelectedMetode(null);
		}
	};

	const handleAdd = () => {
		if (!selectedParam) {
			toast.error('Pilih parameter pengujian terlebih dahulu');
			return;
		}
		if (!selectedMetodeId) {
			toast.error('Pilih metode analisis terlebih dahulu');
			return;
		}

		const metode = selectedMetode || availableMethods.find((m) => m.id === selectedMetodeId);
		if (!metode) {
			toast.error('Metode analisis tidak valid');
			return;
		}
		const item: InputParameterItemSchema = {
			parameterId: selectedParam.id,
			metodeId: metode.id,
			namaParameter: selectedParam.namaParameter,
			satuan: selectedParam.satuan,
			metode: metode.namaMetode || 'Metode Standar SNI',
			biaya: metode.biaya ? String(metode.biaya) : '0',
			dasarHukumBiaya: metode.dasarHukumBiaya ?? null
		};

		onAdd(item);
		toast.success('Parameter Ditambahkan', {
			description: `${item.namaParameter} (${item.metode}) - ${formatCurrency(Number(item.biaya))}`
		});
		onClose();
	};

	return (
		<Dialog modal={true} onOpenChange={(open) => !open && onClose()} open={isOpen}>
			<DialogContent className='flex max-h-[90svh] max-w-full flex-col overflow-hidden sm:max-w-xl'>
				<DialogHeader className='border-b pb-3'>
					<DialogTitle className='flex items-center gap-2 text-lg font-bold'>
						<FlaskConicalIcon className='size-5 text-emerald-600' />
						Pilih Parameter & Metode Analisis
					</DialogTitle>
					<DialogDescription>
						Tentukan parameter pengujian laboratorium beserta metode analisis dan tarif retribusi resmi.
					</DialogDescription>
				</DialogHeader>

				<div className='flex grow flex-col gap-4 overflow-y-auto p-1'>
					{/* 1. Pilih Parameter */}
					<div className='space-y-1.5'>
						<Label className='text-xs font-semibold' htmlFor='modal-param-select'>
							Parameter Pengujian <span className='text-destructive'>*</span>
						</Label>
						<SelectParameter
							className='w-full text-xs'
							id='modal-param-select'
							onChange={(id) => setSelectedParamId(id || '')}
							onValueChange={handleParamChange}
							placeholder='-- Cari dan Pilih Parameter Pengujian --'
							value={selectedParamId}
						/>
					</div>

					{selectedParam && (
						<div className='bg-muted/40 flex flex-wrap items-center gap-2 rounded-lg border p-2.5 text-xs'>
							<span className='text-foreground font-medium'>{selectedParam.namaParameter}</span>
							<Badge variant='outline'>Satuan: {selectedParam.satuan}</Badge>
							<Badge variant='secondary'>Kelompok: {selectedParam.kelompok}</Badge>
						</div>
					)}

					{/* 2. Pilih Metode Analisis */}
					<div className='space-y-1.5'>
						<Label className='text-xs font-semibold' htmlFor='modal-metode-select'>
							Metode Analisis & Tarif Retribusi <span className='text-destructive'>*</span>
						</Label>
						<SelectMetode
							className='w-full text-xs'
							id='modal-metode-select'
							items={availableMethods}
							onChange={(id) => setSelectedMetodeId(id || '')}
							onValueChange={(m) => setSelectedMetode(m || null)}
							placeholder={
								availableMethods.length === 0
									? selectedParamId
										? 'Belum ada metode terdaftar pada parameter ini'
										: 'Pilih parameter terlebih dahulu...'
									: '-- Pilih Metode Analisis --'
							}
							value={selectedMetodeId}
						/>
					</div>

					{/* Rincian Tarif & Dasar Hukum */}
					{selectedMetode && (
						<div className='flex flex-col gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-800 dark:text-emerald-300'>
							<div className='flex items-center justify-between'>
								<span>Tarif Retribusi Pengujian:</span>
								<strong className='text-sm'>{formatCurrency(Number(selectedMetode.biaya) || 0)}</strong>
							</div>
							{selectedMetode.dasarHukumBiaya && (
								<div className='text-muted-foreground pt-1 text-[11px]'>
									Dasar Hukum: {selectedMetode.dasarHukumBiaya}
								</div>
							)}
						</div>
					)}
				</div>

				<DialogFooter className='border-t pt-3'>
					<Button onClick={onClose} type='button' variant='outline'>
						Batal
					</Button>
					<Button
						className='gap-1.5'
						disabled={!selectedParamId || !selectedMetodeId}
						onClick={handleAdd}
						type='button'
					>
						<CheckCircle2Icon className='size-4' />
						Tambahkan Parameter
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
};
