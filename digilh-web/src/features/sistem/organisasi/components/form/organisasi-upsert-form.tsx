'use client';

import dynamic from 'next/dynamic';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { FormSortableCardListField } from '@/shared/components/field/sortable-card-list';
import { FormTextField } from '@/shared/components/field/text';
import { FormTextareaField } from '@/shared/components/field/textarea';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors } from '@/shared/lib/api-client';
import { zodResolver } from '@/shared/utils/zod';
import { revalidateOrganisasi } from '../../actions';
import { QUERY_KEYS } from '../../constants';
import { OrganisasiUpdateSchema, type OrganisasiUpdateSchemaInput } from '../../schema';
import { getOrganisasiActions, updateOrganisasi } from '../../service';
import type { OrganisasiRow } from '../../types';

const MapPicker = dynamic(
	() => import('@/shared/components/map/map-picker').then((m) => m.MapPicker),
	{
		ssr: false,
		loading: () => (
			<div className='bg-muted/40 text-muted-foreground flex h-70 w-full items-center justify-center rounded-lg border text-sm'>
				Memuat peta...
			</div>
		)
	}
);

type OrganisasiUpsertFormProps = { data: OrganisasiRow };

export const OrganisasiUpsertForm = ({ data }: OrganisasiUpsertFormProps) => {
	const { user } = useSessionContext();
	const canEdit = getOrganisasiActions({ userRole: user?.role }).has('edit');

	const {
		handleSubmit,
		control,
		setError,
		setValue,
		watch,
		reset,
		formState: { isSubmitting, isDirty }
	} = useForm<OrganisasiUpdateSchemaInput>({
		resolver: zodResolver(OrganisasiUpdateSchema),
		mode: 'onTouched',
		defaultValues: {
			nama: data.nama || '',
			singkatan: data.singkatan || '',
			deskripsi: data.deskripsi || '',
			visi: data.visi || '',
			misi: data.misi || [],
			pengumuman: data.pengumuman || '',
			alamatJalan: data.alamatJalan || '',
			desaKel: data.desaKel || '',
			kecamatan: data.kecamatan || '',
			kabupatenKota: data.kabupatenKota || '',
			provinsi: data.provinsi || '',
			kodePos: data.kodePos || '',
			notelp: data.notelp || '',
			whatsapp: data.whatsapp || '',
			email: data.email || '',
			logoUrl: data.logoUrl || '',
			facebookUrl: data.facebookUrl || '',
			instagramUrl: data.instagramUrl || '',
			youtubeUrl: data.youtubeUrl || '',
			twitterUrl: data.twitterUrl || '',
			heroBannerUrl: data.heroBannerUrl || '',
			heroTitle: data.heroTitle || '',
			heroDeskripsi: data.heroDeskripsi || '',
			latitude: data.latitude || '-8.392526772110958',
			longitude: data.longitude || '123.41397774603502',
			mapUrl: data.mapUrl || ''
		}
	});

	const { invalidateQueries } = useReactQuery();

	const watchedLat = watch('latitude');
	const watchedLng = watch('longitude');

	const mapPosition = {
		lat: Number(watchedLat) || -8.392526772110958,
		lng: Number(watchedLng) || 123.41397774603502
	};

	const handleMapChange = (pos: { lat: number; lng: number }) => {
		const latStr = pos.lat.toString();
		const lngStr = pos.lng.toString();
		setValue('latitude', latStr, { shouldDirty: true, shouldValidate: true });
		setValue('longitude', lngStr, { shouldDirty: true, shouldValidate: true });
		const googleMapUrl = `https://maps.google.com/maps?q=${latStr},${lngStr}&output=embed`;
		setValue('mapUrl', googleMapUrl, { shouldDirty: true, shouldValidate: true });
	};

	const onSubmit = async (input: OrganisasiUpdateSchemaInput) => {
		await updateOrganisasi(input)
			.then(async () => {
				reset(input);
				await invalidateQueries(QUERY_KEYS.all);
				await revalidateOrganisasi().catch(() => {});
				toast.success('Berhasil', { description: 'Profil organisasi berhasil diperbarui' });
			})
			.catch((e) => {
				const keys = Object.keys(input) as (keyof OrganisasiUpdateSchemaInput)[];
				const { description, fieldErrors } = getFieldErrors(e, keys);
				toast.error('Gagal', {
					description: description || 'Terjadi kesalahan saat memperbarui profil organisasi'
				});
				fieldErrors.forEach(({ key, message }) => {
					setError(key, { message, type: 'value' });
				});
			});
	};

	return (
		<div className='relative w-full'>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan Perubahan...</LoadingOverlay>
			<form className='space-y-8' id='formOrganisasi' onSubmit={handleSubmit(onSubmit)}>
				{/* 1. Identitas & Visi Misi */}
				<section className='border-border/80 bg-card rounded-xl border p-5 shadow-xs'>
					<h3 className='text-foreground text-base font-bold'>Identitas & Visi Misi Kedinasan</h3>
					<p className='text-muted-foreground mb-4 text-xs'>
						Informasi utama nama instansi, singkatan, visi, misi, dan pengumuman jam kerja.
					</p>

					<div className='grid gap-4 sm:grid-cols-2'>
						<div className='sm:col-span-2'>
							<FormTextField
								control={control}
								fieldName='nama'
								label='Nama Resmi Instansi'
								placeholder='Dinas Lingkungan Hidup Kabupaten Lembata'
								required
							/>
						</div>
						<div>
							<FormTextField
								control={control}
								fieldName='singkatan'
								label='Singkatan / Nama Pendek'
								placeholder='DLH Lembata'
							/>
						</div>
						<div>
							<FormTextField
								control={control}
								fieldName='logoUrl'
								label='URL Logo Instansi'
								placeholder='/images/logo/app-logo.webp'
							/>
						</div>
						<div className='sm:col-span-2'>
							<FormTextareaField
								control={control}
								fieldName='deskripsi'
								label='Deskripsi Profil Instansi'
								placeholder='Perangkat daerah Kabupaten Lembata yang bertugas menyelenggarakan urusan pemerintahan di bidang perlindungan...'
							/>
						</div>
						<div className='sm:col-span-2'>
							<FormTextareaField
								control={control}
								fieldName='visi'
								label='Visi'
								placeholder='Tata Kelola Lingkungan yang Berkelanjutan Menuju Lembata Maju dan Lestari'
								required
							/>
						</div>
						<div className='sm:col-span-2'>
							<FormSortableCardListField
								addButtonText='Tambah Poin Misi'
								className='min-w-full'
								control={control}
								description='Daftar poin misi kedinasan. Anda dapat menyeret (drag) item untuk menyesuaikan urutan prioritas.'
								emptyMessage='Belum ada daftar poin misi kedinasan'
								fieldName='misi'
								itemTitle='Poin Misi'
								label='Misi Kedinasan'
								placeholder='Contoh: Mewujudkan tata kelola perlindungan dan pelestarian lingkungan hidup yang berkelanjutan...'
								required
							/>
						</div>
						<div className='sm:col-span-2'>
							<FormTextareaField
								control={control}
								description='Ditampilkan pada header, footer, dan informasi jam operasional pelayanan resmi.'
								fieldName='pengumuman'
								label='Pengumuman / Informasi Jam Kerja Pelayanan'
								placeholder='Pelayanan Kantor: Senin – Jumat, 08:00 – 16:00 WITA.'
							/>
						</div>
					</div>
				</section>

				{/* 2. Alamat & Wilayah */}
				<section className='border-border/80 bg-card rounded-xl border p-5 shadow-xs'>
					<h3 className='text-foreground text-base font-bold'>Alamat & Wilayah Kerja</h3>
					<p className='text-muted-foreground mb-4 text-xs'>
						Lokasi domisili kantor resmi pemerintah daerah.
					</p>

					<div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
						<div className='sm:col-span-2 lg:col-span-3'>
							<FormTextField
								control={control}
								fieldName='alamatJalan'
								label='Alamat Jalan'
								placeholder='Jl. Trans Lembata No. 01'
								required
							/>
						</div>
						<div>
							<FormTextField
								control={control}
								fieldName='desaKel'
								label='Desa / Kelurahan'
								placeholder='Lewoleba Tengah'
							/>
						</div>
						<div>
							<FormTextField
								control={control}
								fieldName='kecamatan'
								label='Kecamatan'
								placeholder='Nubatukan'
							/>
						</div>
						<div>
							<FormTextField
								control={control}
								fieldName='kabupatenKota'
								label='Kabupaten / Kota'
								placeholder='Lembata'
								required
							/>
						</div>
						<div>
							<FormTextField
								control={control}
								fieldName='provinsi'
								label='Provinsi'
								placeholder='Nusa Tenggara Timur'
								required
							/>
						</div>
						<div>
							<FormTextField control={control} fieldName='kodePos' label='Kode Pos' placeholder='86611' />
						</div>
					</div>
				</section>

				{/* 3. Kontak & Saluran Komunikasi */}
				<section className='border-border/80 bg-card rounded-xl border p-5 shadow-xs'>
					<h3 className='text-foreground text-base font-bold'>Kontak & Saluran Komunikasi</h3>
					<p className='text-muted-foreground mb-4 text-xs'>
						Saluran aduan masyarakat, nomor PSTN kantor, WhatsApp, email, dan akun media sosial resmi.
					</p>

					<div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
						<div>
							<FormTextField
								control={control}
								fieldName='notelp'
								label='Telepon Kantor (PSTN)'
								placeholder='(0383) 2343335'
							/>
						</div>
						<div>
							<FormTextField
								control={control}
								fieldName='whatsapp'
								label='Hotline WhatsApp Warga'
								placeholder='6281234567890'
							/>
						</div>
						<div>
							<FormTextField
								control={control}
								fieldName='email'
								label='Email Resmi'
								placeholder='dinaslingkunganhidup2016@gmail.com'
							/>
						</div>
						<div>
							<FormTextField
								control={control}
								fieldName='facebookUrl'
								label='Akun Facebook'
								placeholder='https://facebook.com/dlhlembata'
							/>
						</div>
						<div>
							<FormTextField
								control={control}
								fieldName='instagramUrl'
								label='Akun Instagram'
								placeholder='https://instagram.com/dlhlembata'
							/>
						</div>
						<div>
							<FormTextField
								control={control}
								fieldName='youtubeUrl'
								label='Kanal YouTube'
								placeholder='https://youtube.com/@dlhlembata'
							/>
						</div>
						<div>
							<FormTextField
								control={control}
								fieldName='twitterUrl'
								label='Akun Twitter / X'
								placeholder='https://twitter.com/dlhlembata'
							/>
						</div>
					</div>
				</section>

				{/* 4. Tampilan Hero Banner Landing Page */}
				<section className='border-border/80 bg-card rounded-xl border p-5 shadow-xs'>
					<h3 className='text-foreground text-base font-bold'>Branding & Hero Banner Depan</h3>
					<p className='text-muted-foreground mb-4 text-xs'>
						Atur judul besar, slogan, dan latar visual hero pada halaman utama portal.
					</p>

					<div className='grid gap-4 sm:grid-cols-2'>
						<div>
							<FormTextField
								control={control}
								fieldName='heroTitle'
								label='Judul Hero Banner'
								placeholder='Dinas Lingkungan Hidup Kabupaten Lembata'
							/>
						</div>
						<div>
							<FormTextField
								control={control}
								fieldName='heroBannerUrl'
								label='URL Gambar Banner Hero'
								placeholder='/images/landing/hero-lembata.webp'
							/>
						</div>
						<div className='sm:col-span-2'>
							<FormTextareaField
								control={control}
								fieldName='heroDeskripsi'
								label='Slogan / Tagline Hero'
								placeholder='Aksi Nyata untuk Lembata Lestari, Jaga Bumi Lomblen Hari Ini dan Nanti.'
							/>
						</div>
					</div>
				</section>

				{/* 5. Geospasial & Peta Lokasi Kantor */}
				<section className='border-border/80 bg-card rounded-xl border p-5 shadow-xs'>
					<h3 className='text-foreground text-base font-bold'>Geospasial & Peta Lokasi Kantor</h3>
					<p className='text-muted-foreground mb-4 text-xs'>
						Klik atau geser pin merah pada peta interaktif di bawah untuk menyinkronkan koordinat kantor
						secara otomatis.
					</p>

					<div className='border-border mb-4 overflow-hidden rounded-lg border'>
						<MapPicker className='h-70' onChange={handleMapChange} value={mapPosition} zoom={14} />
					</div>

					<div className='grid gap-4 sm:grid-cols-3'>
						<div>
							<FormTextField
								control={control}
								fieldName='latitude'
								label='Latitude'
								placeholder='-8.392526772110958'
							/>
						</div>
						<div>
							<FormTextField
								control={control}
								fieldName='longitude'
								label='Longitude'
								placeholder='123.41397774603502'
							/>
						</div>
						<div>
							<FormTextField
								control={control}
								fieldName='mapUrl'
								label='Tautan Google Maps'
								placeholder='https://maps.google.com/?q=...'
							/>
						</div>
					</div>
				</section>

				<div className='flex items-center justify-end gap-3 pt-2'>
					<Button disabled={!canEdit || !isDirty || isSubmitting} type='submit'>
						Simpan Perubahan Profil
					</Button>
				</div>
			</form>
		</div>
	);
};
