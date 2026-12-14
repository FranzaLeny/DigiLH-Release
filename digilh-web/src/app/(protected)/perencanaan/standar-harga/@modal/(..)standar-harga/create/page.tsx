import { StandarHargaCreatePage } from '@/features/perencanaan/standar-harga/components/page/create';
import { TITLES } from '@/features/perencanaan/standar-harga/constants';

export const metadata = { title: TITLES.create };

export default function Page() {
	return <StandarHargaCreatePage isModal />;
}
