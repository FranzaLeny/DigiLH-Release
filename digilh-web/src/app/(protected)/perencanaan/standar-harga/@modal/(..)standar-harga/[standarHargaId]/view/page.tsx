import { StandarHargaViewPage } from '@/features/perencanaan/standar-harga/components/page/view';
import { TITLES } from '@/features/perencanaan/standar-harga/constants';

export const metadata = { title: TITLES.view };

export default function Page() {
	return <StandarHargaViewPage isModal />;
}
