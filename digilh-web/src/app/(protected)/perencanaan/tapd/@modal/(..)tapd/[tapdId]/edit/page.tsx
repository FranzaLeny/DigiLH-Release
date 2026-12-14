import { TapdEditPage } from '@/features/perencanaan/tapd/components/page/edit';
import { TITLES } from '@/features/perencanaan/tapd/constants';

export const metadata = { title: TITLES.edit };

export default function Page() {
	return <TapdEditPage isModal />;
}
