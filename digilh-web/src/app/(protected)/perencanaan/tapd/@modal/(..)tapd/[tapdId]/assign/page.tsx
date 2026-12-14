import { TapdAssignPage } from '@/features/perencanaan/tapd/components/page/assign';
import { TITLES } from '@/features/perencanaan/tapd/constants';

export const metadata = { title: TITLES.assign };

export default function Page() {
	return <TapdAssignPage isModal />;
}
