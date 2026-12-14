import { PenomoranEditPage } from '@/features/umum/penomoran/components/page/edit';
import { TITLES } from '@/features/umum/penomoran/constants';

export const metadata = { title: TITLES.edit };

export default function Page() {
	return <PenomoranEditPage isModal />;
}
