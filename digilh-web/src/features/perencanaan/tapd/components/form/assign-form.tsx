'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useId, useMemo, useState, useTransition } from 'react';
import { type Path, useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { SelectRkaJadwal } from '@/features/perencanaan/rka-jadwal/components/common/field-rka-jadwal';
import { QUERY_KEYS as RKA_SKPD_KEYS } from '@/features/perencanaan/rka-skpd/constants';
import { useGetRkaSkpdList } from '@/features/perencanaan/rka-skpd/hooks';
import { CheckboxField } from '@/shared/components/field/checkbox';
import { FieldWrapper } from '@/shared/components/field/field-wrapper';
import { ReadonlyField } from '@/shared/components/field/readonly';
import { TahunField } from '@/shared/components/field/tahun';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors } from '@/shared/lib/api-client';
import { resetFormEmpty } from '@/shared/utils/form';
import { zodResolver } from '@/shared/utils/zod';
import { QUERY_KEYS } from '../../constants';
import { type InputAssignSchema, type OutputAssignSchema, TapdAssignSchema } from '../../schema';
import { assignTapdToSkpd } from '../../service';
import type { TapdDetail } from '../../types';

type TapdAssignFormProps = { tapd: TapdDetail; onClose?: () => void };

const formatRkaSkpdValue = (ids: string[]) => {
	if (ids.length === 0) return [];
	if (ids.length === 1) return ids[0];
	return ids;
};

export const TapdAssignForm = ({ tapd, onClose }: TapdAssignFormProps) => {
	const { invalidateQueries } = useReactQuery();
	const [isPending, startTransition] = useTransition();
	const { back } = useRouter();

	const jadwalSelectId = useId();
	const [filterTahun, setFilterTahun] = useState<number | null>(tapd.tahun ?? null);
	const [activeJadwalId, setActiveJadwalId] = useState<string | undefined>();

	const handleClose = () => {
		resetFormEmpty(reset);
		if (onClose) onClose();
		else back();
	};

	// biome-ignore lint/correctness/useExhaustiveDependencies: only set initial jadwal once when tapd.rkaSkpd loads
	useEffect(() => {
		const uniqueJadwals = Array.from(new Set((tapd.rkaSkpd || []).map((x) => x.jadwalId)));
		if (uniqueJadwals.length > 0 && !activeJadwalId) {
			setActiveJadwalId(uniqueJadwals[0]);
		}
	}, [tapd.rkaSkpd]);

	const initialRkaSkpdIds = useMemo(() => {
		return (tapd.rkaSkpd || []).map((x) => x.id);
	}, [tapd.rkaSkpd]);

	const methods = useForm<InputAssignSchema, unknown, OutputAssignSchema>({
		resolver: zodResolver(TapdAssignSchema),
		defaultValues: { tapdId: tapd.id || '', rkaSkpdIds: formatRkaSkpdValue(initialRkaSkpdIds) }
	});

	const {
		handleSubmit,
		setValue,
		watch,
		setError,
		reset,
		formState: { isValid, errors }
	} = methods;

	const watchedRkaSkpdIds = watch('rkaSkpdIds');

	const selectedRkaSkpdIds = useMemo(() => {
		if (!watchedRkaSkpdIds) return [];
		return Array.isArray(watchedRkaSkpdIds) ? watchedRkaSkpdIds : [watchedRkaSkpdIds];
	}, [watchedRkaSkpdIds]);

	const { data: rkaSkpdRes, isFetching: isFetchingRkaSkpd } = useGetRkaSkpdList(
		{ limit: 100, jadwalId: activeJadwalId as string },
		{ enabled: !!activeJadwalId }
	);

	const skpds = (rkaSkpdRes?.items || []).map((item) => ({
		id: item.id,
		kode: item.kodeSkpd,
		nama: item.namaSkpd
	}));

	const handleSkpdToggle = (id: string, checked: boolean) => {
		const nextIds = checked
			? [...selectedRkaSkpdIds, id]
			: selectedRkaSkpdIds.filter((x) => x !== id);
		setValue('rkaSkpdIds', formatRkaSkpdValue(nextIds), { shouldValidate: true, shouldDirty: true });
	};

	const handleSelectAll = (checked: boolean) => {
		const currentIds = skpds.map((s) => s.id);
		const nextIds = checked
			? Array.from(new Set([...selectedRkaSkpdIds, ...currentIds]))
			: selectedRkaSkpdIds.filter((id) => !currentIds.includes(id));
		setValue('rkaSkpdIds', formatRkaSkpdValue(nextIds), { shouldValidate: true, shouldDirty: true });
	};

	const isAllSelected = skpds.length > 0 && skpds.every((s) => selectedRkaSkpdIds.includes(s.id));

	const onSubmit = async (formData: OutputAssignSchema) => {
		startTransition(async () => {
			await assignTapdToSkpd(formData)
				.then(async () => {
					toast.success('Berhasil', { description: 'TAPD berhasil dipetakan ke SKPD' });
					const queryKeys = formData.rkaSkpdIds
						? typeof formData.rkaSkpdIds === 'string'
							? [formData.rkaSkpdIds]
							: formData.rkaSkpdIds
						: [];
					await invalidateQueries(QUERY_KEYS.all, { removeQuery: [formData.tapdId, ...queryKeys] });
					await invalidateQueries(RKA_SKPD_KEYS.all);
					handleClose();
				})
				.catch((e) => {
					const keys = Object.keys(formData) as (keyof typeof formData)[];
					const { description, fieldErrors } = getFieldErrors(e, keys);
					toast.error('Gagal', { description: description || 'Terjadi kesalahan' });
					fieldErrors.forEach(({ key, message }) => {
						setError(key as Path<InputAssignSchema>, { message, type: 'value' });
					});
				});
		});
	};

	const isLoading = isFetchingRkaSkpd;

	return (
		<>
			<LoadingOverlay isLoading={isPending || isLoading}>Memproses...</LoadingOverlay>
			<form className='form-content' id='formTapdAssign' onSubmit={handleSubmit(onSubmit)}>
				<ReadonlyField label='Konfigurasi TAPD' value={tapd?.nama} />

				<div className='grid grid-cols-1 gap-4 sm:grid-cols-3'>
					<TahunField
						label='Filter Tahun Jadwal'
						onChange={(val) => setFilterTahun(val)}
						placeholder='Semua Tahun'
						value={filterTahun}
					/>
					<FieldWrapper
						className='min-w-full sm:col-span-2'
						id={jadwalSelectId}
						label='Pilih Jadwal RKA'
						required
					>
						<SelectRkaJadwal
							id={jadwalSelectId}
							onChange={(val) => {
								if (typeof val === 'string') {
									setActiveJadwalId(val);
								} else if (val === null) {
									setActiveJadwalId(undefined);
								}
							}}
							params={{ tahun: filterTahun ?? undefined }}
							value={activeJadwalId || null}
						/>
					</FieldWrapper>
				</div>

				<div className='space-y-2'>
					<div className='flex items-center justify-between border-b pt-4 pb-2'>
						<span className='text-sm font-semibold'>Daftar SKPD yang Dipetakan</span>
						{skpds.length > 0 && (
							<CheckboxField
								checked={isAllSelected}
								label='Pilih Semua SKPD'
								onCheckedChange={handleSelectAll}
							/>
						)}
					</div>

					<div className='bg-card/30 max-h-60 space-y-2 overflow-y-auto rounded-md border p-3'>
						{skpds.length === 0 && !isLoading && (
							<div className='text-muted-foreground py-4 text-center text-sm'>
								Tidak ada data SKPD. Pilih jadwal terlebih dahulu.
							</div>
						)}
						{skpds.map((skpd) => (
							<CheckboxField
								checked={selectedRkaSkpdIds.includes(skpd.id)}
								key={skpd.id}
								label={`[${skpd.kode}] ${skpd.nama}`}
								onCheckedChange={(checked) => handleSkpdToggle(skpd.id, checked)}
							/>
						))}
					</div>
					{errors.rkaSkpdIds?.message && (
						<p className='text-destructive mt-1 text-xs'>{errors.rkaSkpdIds.message}</p>
					)}
				</div>
			</form>
			<div className='form-actions'>
				<Button disabled={isPending} onClick={handleClose} type='button' variant='destructive'>
					Batal
				</Button>
				<Button
					disabled={isPending || !isValid || selectedRkaSkpdIds.length === 0}
					form='formTapdAssign'
					type='submit'
				>
					Simpan Pemetaan
				</Button>
			</div>
		</>
	);
};
