import { SumberDanaCreatePage } from '@/features/perencanaan/sumber-dana/components/page/create';
import { TITLES } from '@/features/perencanaan/sumber-dana/constants';

export const metadata = { title: TITLES.create };

export default function Page() {
	return <SumberDanaCreatePage isModal />;
}
