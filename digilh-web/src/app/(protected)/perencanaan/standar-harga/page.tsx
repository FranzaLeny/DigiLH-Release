import { StandarHargaListPage } from '@/features/perencanaan/standar-harga/components/page/list';
import { TITLES } from '@/features/perencanaan/standar-harga/constants';

export const metadata = { title: TITLES.list };

export default function Page() {
	return <StandarHargaListPage />;
}
