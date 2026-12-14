import { KinerjaEditPage } from '@/features/layanan/kinerja/components/page/edit';
import { TITLES } from '@/features/layanan/kinerja/constants';

export const metadata = { title: TITLES.edit };

export default function Page() {
	return <KinerjaEditPage isModal />;
}
