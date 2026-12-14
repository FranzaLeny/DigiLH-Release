import { SumberDanaEditPage } from '@/features/perencanaan/sumber-dana/components/page/edit';
import { TITLES } from '@/features/perencanaan/sumber-dana/constants';

export const metadata = { title: TITLES.edit };

export default function Page() {
	return <SumberDanaEditPage isModal />;
}
