import { SubOrganisasiCreatePage } from '@/features/sistem/organisasi/components/page/sub-organisasi-create-page';
import { TITLES } from '@/features/sistem/organisasi/constants';

export const metadata = { title: TITLES.subOrganisasiCreate };

export default function Page() {
	return <SubOrganisasiCreatePage isModal />;
}
