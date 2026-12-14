import { KinerjaCreatePage } from '@/features/layanan/kinerja/components/page/create';
import { TITLES } from '@/features/layanan/kinerja/constants';

export const metadata = { title: TITLES.create };

export default function Page() {
	return <KinerjaCreatePage isModal />;
}
