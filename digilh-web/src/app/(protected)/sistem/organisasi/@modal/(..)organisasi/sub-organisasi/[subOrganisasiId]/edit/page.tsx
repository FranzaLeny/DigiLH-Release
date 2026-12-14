import { SubOrganisasiEditPage } from '@/features/sistem/organisasi/components/page/sub-organisasi-edit-page';
import { TITLES } from '@/features/sistem/organisasi/constants';

export const metadata = { title: TITLES.subOrganisasiEdit };

export default function Page() {
	return <SubOrganisasiEditPage isModal />;
}
