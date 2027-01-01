'use client';

import { CopyPlusIcon } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { FormSkpdField } from '@/features/umum/skpd/components/common/field-skpd';
import { QUERY_KEYS as SKPD_QUERY_KEYS } from '@/features/umum/skpd/constants';
import { FormTahunField } from '@/shared/components/field/tahun';
import { Button } from '@/shared/components/ui/button';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger
} from '@/shared/components/ui/shadcn/dialog';
import { STATUS } from '@/shared/constants/status';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors } from '@/shared/lib/api-client';
import { zodResolver } from '@/shared/utils/zod';
import { QUERY_KEYS } from '../../constants';
import {
	type InputPenomoranCopySchema,
	type OutputPenomoranCopySchema,
	PenomoranCopySchema
} from '../../schema';
import { copyPenomoranToNextYear } from '../../service';

export type DialogSalinTahunProps = { defaultTahun?: number; disabled?: boolean };

export const DialogSalinTahun = ({
	defaultTahun = new Date().getFullYear(),
	disabled
}: DialogSalinTahunProps) => {
	const [open, setOpen] = useState(false);
	const { invalidateQueries } = useReactQuery();

	const {
		handleSubmit,
		control,
		setError,
		reset,
		formState: { isSubmitting, isValid }
	} = useForm<InputPenomoranCopySchema, unknown, OutputPenomoranCopySchema>({
		resolver: zodResolver(PenomoranCopySchema),
		mode: 'onTouched',
		defaultValues: { tahunSumber: defaultTahun, tahunTujuan: defaultTahun + 1, skpdId: null }
	});

	const onSubmit = async (data: OutputPenomoranCopySchema) => {
		const payload = {
			tahunSumber: data.tahunSumber,
			tahunTujuan: data.tahunTujuan,
			...(data.skpdId ? { skpdId: data.skpdId } : {})
		};

		await copyPenomoranToNextYear(payload)
			.then(async (res) => {
				await Promise.all([
					invalidateQueries(QUERY_KEYS.all, { isIntercept: true, refetchType: 'all' }),
					invalidateQueries(SKPD_QUERY_KEYS.prerequisitesAll, { isIntercept: true, refetchType: 'all' })
				]);
				const count = res?.items?.length ?? 0;
				toast.success('Berhasil', {
					description: `${count} penomoran surat berhasil disalin ke tahun ${data.tahunTujuan}`
				});
				reset({ tahunSumber: defaultTahun, tahunTujuan: defaultTahun + 1, skpdId: null });
				setOpen(false);
			})
			.catch((e) => {
				const keys = Object.keys(data) as (keyof OutputPenomoranCopySchema)[];
				const { description, fieldErrors } = getFieldErrors(e, keys);
				toast.error('Gagal', {
					description: description || 'Terjadi kesalahan saat menyalin penomoran ke tahun berikutnya'
				});
				fieldErrors.forEach(({ key, message }) => {
					setError(key, { message, type: 'value' });
				});
			});
	};

	return (
		<Dialog modal={true} onOpenChange={setOpen} open={open}>
			<DialogTrigger
				render={
					<Button disabled={disabled} type='button' variant='outline'>
						<CopyPlusIcon className='size-4' />
						Salin
					</Button>
				}
			/>
			<DialogContent>
				<LoadingOverlay isLoading={isSubmitting}>Menyalin penomoran...</LoadingOverlay>
				<DialogHeader>
					<DialogTitle>Salin Penomoran ke Tahun Berikutnya</DialogTitle>
					<DialogDescription>
						Salin konfigurasi penomoran surat aktif dari tahun sumber ke tahun tujuan dengan nomor urut
						awal 0.
					</DialogDescription>
				</DialogHeader>
				<form
					className='flex flex-col gap-3'
					id='formCopyPenomoranTahun'
					onSubmit={handleSubmit(onSubmit)}
				>
					<div className='grid grid-cols-1 gap-3 sm:grid-cols-2'>
						<FormTahunField control={control} fieldName='tahunSumber' label='Tahun Sumber' required />
						<FormTahunField control={control} fieldName='tahunTujuan' label='Tahun Tujuan' required />
					</div>
					<FormSkpdField
						control={control}
						description='Kosongkan bila ingin menyalin penomoran untuk seluruh SKPD'
						fieldName='skpdId'
						label='Filter SKPD (Opsional)'
						params={{ status: STATUS.ACTIVE }}
					/>
				</form>
				<DialogFooter>
					<Button disabled={isSubmitting} onClick={() => setOpen(false)} type='button' variant='outline'>
						Batal
					</Button>
					<Button disabled={!isValid || isSubmitting} form='formCopyPenomoranTahun' type='submit'>
						Salin Penomoran
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
};
