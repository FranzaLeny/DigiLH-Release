import { PenomoranCreatePage } from '@/features/umum/penomoran/components/page/create';
import { TITLES } from '@/features/umum/penomoran/constants';

export const metadata = { title: TITLES.create };

export default function Page() {
	return <PenomoranCreatePage isModal />;
}
