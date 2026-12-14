'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { UpdateEmailForm } from '../form/update-email';
import { UpdatePasswordForm } from '../form/update-password';
import { UpdateProfileForm } from '../form/update-profile';
import { SessionList } from './session-list';

export const ProfileTabs = () => {
	return (
		<Tabs defaultValue={'profile'}>
			<TabsList>
				<TabsTrigger value='profile'>Profil</TabsTrigger>
				<TabsTrigger value='email'>Email</TabsTrigger>
				<TabsTrigger value='password'>Kata Sandi</TabsTrigger>
				<TabsTrigger value='sessions'>Sesi Aktif</TabsTrigger>
			</TabsList>
			<TabsContent className='flex' id='profile' title='Data Profil' value='profile'>
				<UpdateProfileForm />
				<div className='hidden w-1/2 flex-col items-center justify-center gap-4 p-4 text-center lg:flex'>
					<div className='h-full px-4 text-justify'>
						<div className='py-2 text-center text-lg font-medium uppercase'>Formulir Data Profile</div>
						<p>Harap isi formulir ini dengan mengikuti petunjuk berikut:</p>
						<ul className='list-disc pl-5'>
							<li>
								<strong>Nama Lengkap</strong> diisi dengan nama lengkap anda dan tidak harus menggunakan
								nama pegawai.
							</li>
							<li>
								<strong>Alamat Email</strong> diisi dengan alamat email sesuai format example@email.com
							</li>
							<li>
								<strong>Nomor Telepon</strong> diisi dengan Nomor Hp yang memiliki Whatsapp yang diawali
								dengan kode negara contoh: +6281234567890
							</li>
						</ul>
						<p>
							Pastikan informasi yang Anda masukkan benar untuk menghindari kesalahan dalam pengolahan
							data.
						</p>
					</div>
				</div>
			</TabsContent>
			<TabsContent id='email' title='Email' value='email'>
				<UpdateEmailForm />
			</TabsContent>
			<TabsContent className='flex' id='password' title='Kata Sandi' value='password'>
				<UpdatePasswordForm />
				<div className='hidden w-1/2 flex-col items-center justify-center gap-4 p-4 lg:flex'>
					<div className='h-full px-4 text-justify'>
						<div className='py-2 text-center text-lg font-medium uppercase'>Formulir Ubah Kata Sandi</div>
						<ul className='list-disc pl-5'>
							<li>
								<strong>Kata Sandi Baru</strong> digunakan untuk mengganti kata sandi Anda. Kata sandi ini
								harus memiliki panjang minimal 8 karakter dan mengandung setidaknya satu huruf besar, satu
								huruf kecil, satu angka, dan satu karakter khusus.
							</li>
							<li>
								<strong>Konfirmasi Kata Sandi Baru</strong> digunakan untuk memastikan kata sandi baru yang
								Anda masukkan sudah benar. Pastikan isinya sama persis dengan kolom Kata Sandi Baru.
							</li>
							<li>
								<strong>Kata Sandi</strong> digunakan untuk konfirmasi keamanan, terutama saat Anda ingin
								mengganti kata sandi atau alamat email.
							</li>
						</ul>
					</div>
				</div>
			</TabsContent>
			<TabsContent className='flex' id='sessions' title='Sesi Aktif' value='sessions'>
				<SessionList />
				<div className='hidden w-1/2 flex-col items-center justify-center gap-4 p-4 lg:flex'>
					<div className='h-full px-4 text-justify'>
						<div className='py-2 text-center text-lg font-medium uppercase'>Manajemen Sesi</div>
						<p>
							Daftar ini menunjukkan semua perangkat yang saat ini masuk ke akun Anda. Anda dapat mencabut
							sesi apa pun yang tidak Anda kenali.
						</p>
						<ul className='list-disc pl-5'>
							<li>
								<strong>Sesi Ini</strong> adalah perangkat yang sedang Anda gunakan saat ini.
							</li>
							<li>
								<strong>Revoke</strong> akan segera mengeluarkan perangkat tersebut dari akun Anda. Sesi
								yang dicabut tidak akan bisa lagi mengakses aplikasi tanpa login ulang.
							</li>
						</ul>
					</div>
				</div>
			</TabsContent>
		</Tabs>
	);
};
