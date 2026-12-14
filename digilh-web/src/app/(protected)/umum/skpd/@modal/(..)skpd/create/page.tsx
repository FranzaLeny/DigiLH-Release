import { SkpdCreatePage } from '@/features/umum/skpd/components/page/create';
import { TITLES } from '@/features/umum/skpd/constants';

export const metadata = { title: TITLES.create };

export default function Page() {
	return <SkpdCreatePage isModal />;
}
