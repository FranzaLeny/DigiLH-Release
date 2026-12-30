'use client';

import { useEffect, useMemo, useState } from 'react';

import { useGetTapdList } from '@/features/perencanaan/tapd/hooks';
import { Select } from '@/shared/components/field/select';
import { Button } from '@/shared/components/ui/shadcn/button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle
} from '@/shared/components/ui/shadcn/dialog';
import { Spinner } from '@/shared/components/ui/shadcn/spinner';
import { STATUS } from '@/shared/constants/status';
import { DEFAULT_TAPD_ANGGOTA } from '../../constants';

type TapdDefaultDialogProps = {
	open: boolean;
	canListTapd: boolean;
	canMapTapd: boolean;
	isApplying: boolean;
	onUseDefault: () => void;
	onDecline: () => void;
	onUseTemporary: (tapdId: string) => Promise<void> | void;
	onMapTapd: (tapdId: string) => Promise<void> | void;
};

export const TapdDefaultDialog = ({
	open,
	canListTapd,
	canMapTapd,
	isApplying,
	onUseDefault,
	onDecline,
	onUseTemporary,
	onMapTapd
}: TapdDefaultDialogProps) => {
	const [selectedTapdId, setSelectedTapdId] = useState<string | null>(null);

	const { data: tapdRes, isFetching: isFetchingTapd } = useGetTapdList(
		{ limit: 100 },
		{ enabled: open && canListTapd }
	);

	const activeTapdList = useMemo(
		() => (tapdRes?.items || []).filter((item) => item.status === STATUS.ACTIVE),
		[tapdRes?.items]
	);

	const tapdOptions = useMemo(
		() =>
			activeTapdList.map((item) => ({
				value: item.id,
				label: item.tahun ? `[Mulai ${item.tahun}] ${item.nama}` : item.nama
			})),
		[activeTapdList]
	);

	useEffect(() => {
		if (!open) {
			setSelectedTapdId(null);
		}
	}, [open]);

	return (
		<Dialog
			onOpenChange={(nextOpen) => {
				if (!nextOpen && !isApplying) {
					onDecline();
				}
			}}
			open={open}
		>
			<DialogContent className='sm:max-w-lg'>
				<DialogHeader>
					<DialogTitle>Data TAPD Belum Dipetakan</DialogTitle>
					<DialogDescription>
						{canMapTapd
							? 'SKPD ini belum memiliki pemetaan TAPD. Anda dapat memilih TAPD aktif untuk dipetakan permanen, digunakan sementara pada laporan ini, menggunakan TAPD default, atau menyembunyikan tabel TAPD.'
							: canListTapd
								? 'SKPD ini belum memiliki pemetaan TAPD. Anda dapat memilih TAPD aktif untuk digunakan sementara pada laporan ini, menggunakan TAPD default, atau menyembunyikan tabel TAPD.'
								: 'SKPD ini belum memiliki pemetaan TAPD. Apakah Anda ingin menggunakan data TAPD default pada laporan ini?'}
					</DialogDescription>
				</DialogHeader>

				{canListTapd ? (
					<div className='space-y-3'>
						<Select
							disabled={isApplying}
							isLoading={isFetchingTapd}
							items={tapdOptions}
							label='Pilih TAPD Aktif'
							onChange={(val) => setSelectedTapdId(val)}
							placeholder={
								isFetchingTapd
									? 'Memuat daftar TAPD aktif...'
									: activeTapdList.length === 0
										? 'Tidak ada TAPD aktif tersedia'
										: 'Pilih TAPD aktif...'
							}
							value={selectedTapdId}
						/>
					</div>
				) : (
					<div className='bg-muted/40 rounded-md border p-3 text-xs'>
						<p className='mb-2 font-semibold'>Daftar Default TAPD:</p>
						<ul className='space-y-1'>
							{DEFAULT_TAPD_ANGGOTA.map((item, idx) => (
								<li key={item.id}>
									{idx + 1}. {item.nama} — {item.jabatan} ({item.nip})
								</li>
							))}
						</ul>
					</div>
				)}

				<DialogFooter className='flex-wrap gap-2'>
					<Button disabled={isApplying} onClick={onDecline} type='button' variant='outline'>
						Tidak, Sembunyikan TAPD
					</Button>

					{canListTapd ? (
						<>
							<Button disabled={isApplying} onClick={onUseDefault} type='button' variant='secondary'>
								Gunakan Default TAPD
							</Button>
							<Button
								disabled={isApplying || !selectedTapdId}
								onClick={() => selectedTapdId && onUseTemporary(selectedTapdId)}
								type='button'
								variant={canMapTapd ? 'secondary' : 'default'}
							>
								{isApplying && <Spinner className='size-4' />}
								Gunakan Sementara
							</Button>
							{canMapTapd && (
								<Button
									disabled={isApplying || !selectedTapdId}
									onClick={() => selectedTapdId && onMapTapd(selectedTapdId)}
									type='button'
								>
									{isApplying && <Spinner className='size-4' />}
									Petakan TAPD
								</Button>
							)}
						</>
					) : (
						<Button onClick={onUseDefault} type='button'>
							Ya, Gunakan Default TAPD
						</Button>
					)}
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
};
