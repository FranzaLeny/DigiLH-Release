import { SubOrganisasiViewPage } from '@/features/sistem/organisasi/components/page/sub-organisasi-view-page';
import { TITLES } from '@/features/sistem/organisasi/constants';

export const metadata = { title: TITLES.subOrganisasiDetail };

export default function Page() {
	return <SubOrganisasiViewPage isModal />;
}
