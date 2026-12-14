import { StandarHargaEditPage } from '@/features/perencanaan/standar-harga/components/page/edit';
import { TITLES } from '@/features/perencanaan/standar-harga/constants';

export const metadata = { title: TITLES.edit };

export default function Page() {
	return <StandarHargaEditPage isModal />;
}
