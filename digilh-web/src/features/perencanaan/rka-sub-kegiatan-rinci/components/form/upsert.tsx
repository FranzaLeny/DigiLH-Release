'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { FormAkunField } from '@/features/perencanaan/akun/components/common/field-akun';
import { QUERY_KEYS as RKA_SUB_GIAT_QUERY_KEYS } from '@/features/perencanaan/rka-sub-kegiatan/constants';
import type { RkaSubGiat } from '@/features/perencanaan/rka-sub-kegiatan/types';
import { FormSatuanField } from '@/features/perencanaan/satuan/components/common/field-satuan';
import { FormStandarHargaField } from '@/features/perencanaan/standar-harga/components/common/field-standar-harga';
import type { StandarHargaListItem } from '@/features/perencanaan/standar-harga/types';
import { FormCheckboxField } from '@/shared/components/field/checkbox';
import { FormNumberField } from '@/shared/components/field/number';
import { ReadonlyField } from '@/shared/components/field/readonly';
import { FormSelectField } from '@/shared/components/field/select';
import { FormTextField } from '@/shared/components/field/text';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Alert, AlertDescription } from '@/shared/components/ui/shadcn/alert';
import { Button } from '@/shared/components/ui/shadcn/button';
import { Separator } from '@/shared/components/ui/shadcn/separator';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors } from '@/shared/lib/api-client';
import { resetFormEmpty } from '@/shared/utils/form';
import { formatCurrency } from '@/shared/utils/number';
import { zodResolver } from '@/shared/utils/zod';
import { DEFAULT_PPN_RATE, QUERY_KEYS, TIPE_STANDAR_HARGA_OPTIONS } from '../../constants';
import { buildRkaSubGiatRinciSchema, type RkaSubGiatRinciFormInput } from '../../schema';
import {
	calculateRincianMetrics,
	createRkaSubGiatRinci,
	getDefaultRincianFormValues,
	getObjekBelanjaConfig,
	hasRincianMurniData,
	toRincianCreatePayload,
	toRincianUpdatePayload,
	updateRkaSubGiatRinci
} from '../../service';
import type { RkaSubGiatRinciDetail } from '../../types';
import { FormKelompokField } from '../common/field-kelompok';
import { FormKeteranganField } from '../common/field-keterangan';
import { FormObjekBelanjaField } from '../common/field-objek-belanja';
import { FormSumberDanaSubGiatField } from '../common/field-sumber-dana-sub-giat';
import { KelompokDialog } from './kelompok-dialog';
import { KeteranganDialog } from './keterangan-dialog';

type RkaSubGiatRinciUpsertFormProps = {
	subGiat: RkaSubGiat;
	detail?: RkaSubGiatRinciDetail | null;
	onClose?: () => void;
};

export const RkaSubGiatRinciUpsertForm = ({
	subGiat,
	detail,
	onClose
}: RkaSubGiatRinciUpsertFormProps) => {
	const { back } = useRouter();
	const { invalidateQueries } = useReactQuery();
	const isEdit = Boolean(detail);

	const isPerubahan = subGiat.rkaJadwal?.isPerubahan === 1;
	const isMurniItem = hasRincianMurniData(detail);
	const isPerubahanEdit = isEdit && isPerubahan;
	const isPerubahanMurniItem = isPerubahanEdit && isMurniItem;

	const schema = useMemo(
		() => buildRkaSubGiatRinciSchema({ allowZeroVolume: isPerubahanMurniItem }),
		[isPerubahanMurniItem]
	);

	const [selectedStandarHarga, setSelectedStandarHarga] = useState<StandarHargaListItem | null>(
		null
	);
	const [kelDialogOpen, setKelDialogOpen] = useState(false);
	const [ketDialogOpen, setKetDialogOpen] = useState(false);

	const {
		control,
		handleSubmit,
		reset,
		watch,
		setValue,
		getValues,
		setError,
		formState: { isSubmitting }
	} = useForm<RkaSubGiatRinciFormInput>({
		resolver: zodResolver(schema),
		defaultValues: getDefaultRincianFormValues(detail)
	});

	useEffect(() => {
		reset(getDefaultRincianFormValues(detail));
	}, [detail, reset]);

	const jenisBl = watch('jenisBl');
	const akunId = watch('akunId');
	const tipeStandarHarga = watch('tipeStandarHarga');
	const hargaSatuan = watch('hargaSatuan');
	const isPajak = watch('isPajak');
	const pajak = watch('pajak');
	const vol1 = watch('vol1');
	const vol2 = watch('vol2');
	const vol3 = watch('vol3');
	const vol4 = watch('vol4');
	const sat1 = watch('sat1');
	const sat2 = watch('sat2');
	const sat3 = watch('sat3');
	const sat4 = watch('sat4');

	const objekConfig = getObjekBelanjaConfig(jenisBl);
	const requiresStandarHarga = objekConfig?.requiresStandarHarga ?? false;
	const hasPajak = objekConfig?.hasPajak ?? false;
	const tahun = subGiat.rkaJadwal?.tahun || new Date().getFullYear();
	const rkaSubGiatAktifId = subGiat.rkaSubGiatAktifId || subGiat.id;

	const metrics = calculateRincianMetrics({
		vol1,
		vol2,
		vol3,
		vol4,
		sat1,
		sat2,
		sat3,
		sat4,
		hargaSatuan,
		hasPajak,
		isPajak,
		pajak
	});

	const previewSh =
		selectedStandarHarga ?? (watch('standarHargaId') ? detail?.standarHarga : null) ?? null;

	// Clear tingkat 2-4 volume/satuan when vol1 is 0 so schema validation does not fail
	// biome-ignore lint/correctness/useExhaustiveDependencies: setValue is stable
	useEffect(() => {
		if (vol1 === 0) {
			setValue('vol2', null, { shouldValidate: true });
			setValue('sat2', null, { shouldValidate: true });
			setValue('vol3', null, { shouldValidate: true });
			setValue('sat3', null, { shouldValidate: true });
			setValue('vol4', null, { shouldValidate: true });
			setValue('sat4', null, { shouldValidate: true });
		}
	}, [vol1]);

	const handleClose = () => {
		resetFormEmpty(reset);
		if (onClose) onClose();
		else back();
	};

	const handleJenisBlChange = (nextJenisBl: string | null) => {
		if (isPerubahanMurniItem) return;
		setValue('akunId', '', { shouldValidate: false });
		setValue('standarHargaId', null, { shouldValidate: false });
		setValue('hargaSatuan', 0, { shouldValidate: false });
		setValue('isPajak', false, { shouldValidate: false });
		setValue('pajak', 0, { shouldValidate: false });
		setValue('lokusAkunTeks', '', { shouldValidate: false });
		setSelectedStandarHarga(null);
		if (!nextJenisBl) return;
		const nextConfig = getObjekBelanjaConfig(nextJenisBl);
		if (nextConfig?.requiresStandarHarga && !getValues('tipeStandarHarga')) {
			setValue('tipeStandarHarga', 'SSH');
		}
	};

	const handleAkunChange = () => {
		if (isPerubahanMurniItem) return;
		setValue('standarHargaId', null, { shouldValidate: false });
		setSelectedStandarHarga(null);
		if (requiresStandarHarga) {
			setValue('hargaSatuan', 0, { shouldValidate: false });
		}
	};

	const handleTipeStandarHargaChange = () => {
		if (isPerubahanMurniItem) return;
		setValue('standarHargaId', null, { shouldValidate: false });
		setSelectedStandarHarga(null);
		setValue('hargaSatuan', 0, { shouldValidate: false });
	};

	const handleStandarHargaSelect = (item: StandarHargaListItem | null) => {
		setSelectedStandarHarga(item);
		if (item) {
			setValue('hargaSatuan', item.harga, { shouldValidate: true });
			if (!getValues('sat1') && item.satuan) {
				setValue('sat1', item.satuan, { shouldValidate: true });
			}
		} else {
			setValue('hargaSatuan', 0, { shouldValidate: false });
		}
	};

	useEffect(() => {
		if (!hasPajak) return;
		if (isPajak) {
			if (getValues('pajak') === 0) {
				setValue('pajak', DEFAULT_PPN_RATE, { shouldValidate: true });
			}
		} else if (getValues('pajak') !== 0) {
			setValue('pajak', 0, { shouldValidate: true });
		}
	}, [hasPajak, isPajak, getValues, setValue]);

	const onSubmit = async (values: RkaSubGiatRinciFormInput) => {
		try {
			if (isEdit && detail) {
				const payload = toRincianUpdatePayload(values, { onlyVolumeAndSatuan: isPerubahanEdit });
				await updateRkaSubGiatRinci(detail.id, payload);
				await invalidateQueries(QUERY_KEYS.all, { removeQuery: detail.id });
				await invalidateQueries(RKA_SUB_GIAT_QUERY_KEYS.all);
				toast.success('Berhasil', { description: 'Rincian belanja berhasil diperbarui.' });
			} else {
				const payload = toRincianCreatePayload(subGiat.id, values);
				await createRkaSubGiatRinci(payload);
				await invalidateQueries(QUERY_KEYS.all);
				await invalidateQueries(RKA_SUB_GIAT_QUERY_KEYS.all);
				toast.success('Berhasil', { description: 'Rincian belanja berhasil ditambahkan.' });
			}
			handleClose();
		} catch (e) {
			const keys = Object.keys(values) as (keyof RkaSubGiatRinciFormInput)[];
			const { description, fieldErrors } = getFieldErrors(e, keys);
			toast.error('Gagal menyimpan rincian belanja', {
				description: description || 'Terjadi kesalahan sistem'
			});
			fieldErrors.forEach(({ key, message }) => setError(key, { message, type: 'value' }));
		}
	};

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<form className='form-content' id='formRkaSubGiatRinci' onSubmit={handleSubmit(onSubmit)}>
				{isPerubahanEdit && detail && (
					<>
						<Alert className='min-w-full'>
							<AlertDescription className='text-xs'>
								Pada jadwal perubahan, hanya <strong>Volume</strong> dan <strong>Satuan</strong> yang dapat
								diubah.
								{isPerubahanMurniItem && (
									<>
										{' '}
										Untuk item anggaran murni, Anda dapat mengubah volume hingga <strong>0</strong> untuk
										menolkan anggaran.
									</>
								)}
							</AlertDescription>
						</Alert>

						<ReadonlyField
							className='min-w-full'
							label='Uraian / Komponen'
							value={detail.namaStandarHarga || detail.akun?.namaAkun || detail.jenisBl}
						/>
						<ReadonlyField
							className='min-w-56'
							label='Rekening / Akun'
							value={`${detail.kodeAkun} ${detail.akun?.namaAkun || ''}`.trim()}
						/>

						<ReadonlyField
							className='min-w-44'
							label='Harga Satuan'
							value={formatCurrency(detail.hargaSatuan)}
						/>
						{hasPajak && (
							<ReadonlyField className='min-w-36' label='PPN' value={`${detail.pajak ?? 0}%`} />
						)}
					</>
				)}
				<FormKelompokField
					className='min-w-full'
					control={control}
					fieldName='kelompokId'
					onQuickCreate={() => setKelDialogOpen(true)}
					required
					rkaSubGiatAktifId={rkaSubGiatAktifId}
				/>
				<FormSumberDanaSubGiatField
					className='min-w-full'
					control={control}
					fieldName='rkaSubGiatDanaId'
					items={subGiat.rkaSubGiatDana || []}
					onValueChange={(v) =>
						setValue('sipdDanaId', v?.sipdSumberDanaId || undefined, { shouldValidate: false })
					}
					required
				/>
				<FormKeteranganField
					className='min-w-full'
					control={control}
					fieldName='keteranganId'
					onQuickCreate={() => setKetDialogOpen(true)}
					required
					rkaSubGiatAktifId={rkaSubGiatAktifId}
				/>
				{!isPerubahanEdit && (
					<>
						<FormObjekBelanjaField
							className='min-w-full'
							control={control}
							fieldName='jenisBl'
							label='Objek Belanja'
							onValueChange={(item) => handleJenisBlChange(item?.value || null)}
							required
						/>
						<FormAkunField
							className='min-w-full'
							control={control}
							disabled={!jenisBl}
							fieldName='akunId'
							label='Rekening / Akun'
							onValueChange={handleAkunChange}
							params={{
								tahun,
								setInput: 1,
								setKabKota: 1,
								isLocked: 0,
								...(objekConfig?.akunFilter ?? {})
							}}
							required
						/>

						{objekConfig &&
							(requiresStandarHarga ? (
								<>
									<FormSelectField
										className='min-w-44'
										control={control}
										fieldName='tipeStandarHarga'
										items={[...TIPE_STANDAR_HARGA_OPTIONS]}
										label='Jenis Standar Harga'
										onValueChange={handleTipeStandarHargaChange}
										required
									/>
									<FormStandarHargaField
										className='min-w-64'
										control={control}
										disabled={!akunId || !tipeStandarHarga}
										fieldName='standarHargaId'
										label='Komponen'
										onValueChange={handleStandarHargaSelect}
										params={{
											tahun,
											akunId: akunId || undefined,
											tipeStandarHarga: tipeStandarHarga || undefined
										}}
										required
									/>

									{previewSh && (
										<>
											<ReadonlyField
												className='min-w-32'
												label='TKDN'
												value={`${previewSh.nilaiTkdn ?? 0} %`}
											/>
											<ReadonlyField
												className='min-w-40'
												label='Satuan Komponen'
												value={previewSh.satuan || '-'}
											/>
											<ReadonlyField
												className='min-w-44'
												label='Harga Satuan (Master)'
												value={formatCurrency(previewSh.harga)}
											/>
											<ReadonlyField
												className='min-w-full'
												label='Spesifikasi Komponen'
												value={previewSh.spek || '-'}
											/>
										</>
									)}

									<FormCheckboxField
										className='min-w-48'
										control={control}
										fieldName='isPajak'
										label='Tambahkan Pajak (PPN)'
									/>
									{isPajak && (
										<FormNumberField
											className='min-w-40'
											control={control}
											fieldName='pajak'
											label='Persentase Pajak (%)'
											max={100}
											min={0}
											required
										/>
									)}
								</>
							) : (
								<>
									<FormNumberField
										className='min-w-56'
										control={control}
										fieldName='hargaSatuan'
										label='Harga Satuan (Rp)'
										min={0}
										placeholder='Masukkan harga satuan...'
										required
									/>
									{objekConfig.hasLokus && (
										<FormTextField
											className='min-w-56'
											control={control}
											fieldName='lokusAkunTeks'
											label={objekConfig.lokusLabel || 'Penerima / Lokasi'}
											placeholder='Opsional...'
										/>
									)}
								</>
							))}
					</>
				)}

				<Separator className='min-w-full' />

				<FormNumberField
					className='@sm:min-w-[calc(42%-0.5rem)]'
					control={control}
					fieldName='vol1'
					label='Volume 1'
					min={0}
					required
				/>
				<FormSatuanField
					className='@sm:min-w-[calc(58%-0.5rem)]'
					control={control}
					fieldName='sat1'
					label='Satuan 1'
					required
				/>

				<FormNumberField
					className='@sm:min-w-[calc(42%-0.5rem)]'
					control={control}
					disabled={vol1 === 0}
					fieldName='vol2'
					label='Volume 2'
					min={0}
				/>
				<FormSatuanField
					className='@sm:min-w-[calc(58%-0.5rem)]'
					control={control}
					disabled={vol1 === 0}
					fieldName='sat2'
					label='Satuan 2'
				/>

				<FormNumberField
					className='@sm:min-w-[calc(42%-0.5rem)]'
					control={control}
					disabled={vol1 === 0}
					fieldName='vol3'
					label='Volume 3'
					min={0}
				/>
				<FormSatuanField
					className='@sm:min-w-[calc(58%-0.5rem)]'
					control={control}
					disabled={vol1 === 0}
					fieldName='sat3'
					label='Satuan 3'
				/>

				<FormNumberField
					className='@sm:min-w-[calc(42%-0.5rem)]'
					control={control}
					disabled={vol1 === 0}
					fieldName='vol4'
					label='Volume 4'
					min={0}
				/>
				<FormSatuanField
					className='@sm:min-w-[calc(58%-0.5rem)]'
					control={control}
					disabled={vol1 === 0}
					fieldName='sat4'
					label='Satuan 4'
				/>

				<div className='bg-muted/50 min-w-full space-y-2 rounded-lg border p-3 text-sm'>
					<div className='flex items-center justify-between'>
						<span className='text-muted-foreground'>Volume Total</span>
						<span className='font-medium'>{metrics.volume}</span>
					</div>
					<div className='flex items-center justify-between gap-4'>
						<span className='text-muted-foreground'>Koefisien (Keterangan Jumlah)</span>
						<span className='text-right font-medium'>{metrics.koefisien || '-'}</span>
					</div>
					<div className='flex items-center justify-between'>
						<span className='text-muted-foreground'>Subtotal</span>
						<span>{formatCurrency(metrics.subtotal)}</span>
					</div>
					{hasPajak && isPajak && (
						<div className='flex items-center justify-between'>
							<span className='text-muted-foreground'>PPN ({pajak}%)</span>
							<span>{formatCurrency(metrics.nilaiPajak)}</span>
						</div>
					)}
					<Separator />
					<div className='flex items-center justify-between text-base font-bold'>
						<span>Total Belanja</span>
						<span>{formatCurrency(metrics.totalHarga)}</span>
					</div>

					{isPerubahanMurniItem && detail && (
						<div className='text-muted-foreground mt-2 border-t pt-2 text-xs'>
							<div>
								Anggaran Murni: {detail.koefisienMurni || '-'} @ {formatCurrency(detail.hargaSatuanMurni)} ={' '}
								<strong>{formatCurrency(detail.totalHargaMurni)}</strong>
							</div>
							<div>
								Selisih Perubahan:{' '}
								<strong>
									{metrics.totalHarga - detail.totalHargaMurni > 0 ? '+' : ''}
									{formatCurrency(metrics.totalHarga - detail.totalHargaMurni)}
								</strong>
							</div>
						</div>
					)}
				</div>
			</form>
			<div className='form-actions'>
				<Button disabled={isSubmitting} onClick={handleClose} type='button' variant='outline'>
					Batal
				</Button>
				<Button disabled={isSubmitting} form='formRkaSubGiatRinci' type='submit'>
					{isEdit ? 'Simpan Perubahan' : 'Simpan'}
				</Button>
			</div>

			<KelompokDialog
				onOpenChange={setKelDialogOpen}
				onSuccess={(row) => setValue('kelompokId', row.id, { shouldValidate: true })}
				open={kelDialogOpen}
				rkaSubGiatId={subGiat.id}
			/>
			<KeteranganDialog
				onOpenChange={setKetDialogOpen}
				onSuccess={(row) => setValue('keteranganId', row.id, { shouldValidate: true })}
				open={ketDialogOpen}
				rkaSubGiatId={subGiat.id}
			/>
		</>
	);
};
