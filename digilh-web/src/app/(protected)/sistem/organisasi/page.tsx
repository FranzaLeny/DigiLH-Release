import { OrganisasiPage } from '@/features/sistem/organisasi/components/page/organisasi-page';
import { TITLES } from '@/features/sistem/organisasi/constants';

export const metadata = { title: TITLES.profil };

export default function Page() {
	return <OrganisasiPage />;
}
