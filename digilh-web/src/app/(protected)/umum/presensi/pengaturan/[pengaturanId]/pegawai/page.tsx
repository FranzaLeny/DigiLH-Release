import { PresensiPengaturanPegawaiPage } from '@/features/umum/presensi/components/page/pengaturan-pegawai';
import { TITLES } from '@/features/umum/presensi/constants';

export const metadata = { title: TITLES.pengaturanPegawai };

export default function Page() {
	return <PresensiPengaturanPegawaiPage />;
}
