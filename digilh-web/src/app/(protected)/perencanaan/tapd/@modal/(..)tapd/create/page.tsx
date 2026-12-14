import { TapdCreatePage } from '@/features/perencanaan/tapd/components/page/create';
import { TITLES } from '@/features/perencanaan/tapd/constants';

export const metadata = { title: TITLES.create };

export default function Page() {
	return <TapdCreatePage isModal />;
}
