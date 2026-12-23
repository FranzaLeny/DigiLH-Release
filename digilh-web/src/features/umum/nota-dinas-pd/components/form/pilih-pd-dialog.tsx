'use client';

import { Loader2, Search, Sparkles } from 'lucide-react';
import { useState } from 'react';

import { useGetPerjalananDinasList } from '@/features/umum/perjalanan-dinas/hooks';
import type { PerjalananDinasListItem } from '@/features/umum/perjalanan-dinas/types';
import { Button } from '@/shared/components/ui/shadcn/button';
import { Checkbox } from '@/shared/components/ui/shadcn/checkbox';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle
} from '@/shared/components/ui/shadcn/dialog';
import { Input } from '@/shared/components/ui/shadcn/input';
import { cn } from '@/shared/utils/css';
import { formatLongDate } from '@/shared/utils/date';

type PilihPdDialogProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onConfirm: (perjalananDinasId: string, gunakanAi: boolean) => void;
	isPending?: boolean;
};

export const PilihPdDialog = ({
	open,
	onOpenChange,
	onConfirm,
	isPending = false
}: PilihPdDialogProps) => {
	const [search, setSearch] = useState('');
	const [selectedId, setSelectedId] = useState<string>('');
	const [gunakanAi, setGunakanAi] = useState(true);

	const { data, isLoading } = useGetPerjalananDinasList(
		{ page: 1, limit: 15, search: search || undefined },
		{ enabled: open }
	);

	const items = data?.items ?? [];

	const handleConfirm = () => {
		if (!selectedId) return;
		onConfirm(selectedId, gunakanAi);
	};

	return (
		<Dialog onOpenChange={onOpenChange} open={open}>
			<DialogContent className='sm:max-w-4xl'>
				<DialogHeader>
					<DialogTitle className='flex items-center gap-2'>
						<Sparkles className='text-primary size-4' />
						Isi Otomatis dari Perjalanan Dinas
					</DialogTitle>
					<DialogDescription>
						Pilih 1 data Perjalanan Dinas sebagai referensi. Sistem akan memetakan pelaksana, jadwal,
						tujuan, RKA, dan menyusun draf narasi Nota Dinas ke dalam form.
					</DialogDescription>
				</DialogHeader>

				<div className='relative'>
					<Search className='text-muted-foreground absolute top-2.5 left-3 size-4' />
					<Input
						className='pl-9'
						onChange={(e) => setSearch(e.target.value)}
						placeholder='Cari maksud, tujuan, atau nomor surat perjalanan dinas...'
						value={search}
					/>
				</div>

				<div className='max-h-80 space-y-2 overflow-y-auto pr-1'>
					{isLoading ? (
						<div className='text-muted-foreground flex items-center justify-center py-8 text-sm'>
							<Loader2 className='mr-2 size-4 animate-spin' />
							Memuat daftar perjalanan dinas...
						</div>
					) : items.length === 0 ? (
						<div className='text-muted-foreground py-8 text-center text-sm'>
							Tidak ada data perjalanan dinas ditemukan.
						</div>
					) : (
						items.map((pd: PerjalananDinasListItem) => {
							const isSelected = selectedId === pd.id;
							return (
								<button
									className={cn(
										'w-full rounded-lg border p-3 text-left transition-colors',
										isSelected ? 'border-primary bg-primary/5' : 'border-border hover:bg-muted/50'
									)}
									key={pd.id}
									onClick={() => setSelectedId(pd.id)}
									type='button'
								>
									<div className='flex items-start justify-between gap-2'>
										<div className='space-y-1'>
											<div className='text-sm font-medium'>{pd.maksudPd}</div>
											<div className='text-muted-foreground text-xs'>
												Tujuan: {pd.tempatTujuan} &bull; {formatLongDate(pd.tanggalBerangkat)} s/d{' '}
												{formatLongDate(pd.tanggalPulang)}
											</div>
										</div>
										<span className='bg-muted shrink-0 rounded px-2 py-0.5 text-xs'>
											{pd.noUrut ? `No. ${pd.noUrut}` : 'Draft'}
										</span>
									</div>
								</button>
							);
						})
					)}
				</div>

				<label
					className='flex cursor-pointer items-center gap-2 rounded-md border p-3 text-sm'
					htmlFor='gunakan-ai-checkbox'
				>
					<Checkbox
						checked={gunakanAi}
						id='gunakan-ai-checkbox'
						onCheckedChange={(checked) => setGunakanAi(Boolean(checked))}
					/>
					<span>
						Gunakan bantuan AI (Gemini) untuk menyusun Dasar, Latar Belakang, dan Hasil yang Diharapkan
						berdasarkan Program/Kegiatan/Sub Kegiatan RKA
					</span>
				</label>

				<DialogFooter>
					<Button
						disabled={isPending}
						onClick={() => onOpenChange(false)}
						type='button'
						variant='outline'
					>
						Batal
					</Button>
					<Button disabled={!selectedId || isPending} onClick={handleConfirm} type='button'>
						{isPending ? (
							<Loader2 className='mr-2 size-4 animate-spin' />
						) : (
							<Sparkles className='mr-2 size-4' />
						)}
						{isPending ? 'Memproses...' : 'Plot ke Form'}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
};
