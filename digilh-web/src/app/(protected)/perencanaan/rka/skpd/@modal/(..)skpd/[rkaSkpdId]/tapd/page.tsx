import { RkaSkpdAssignTapdPage } from '@/features/perencanaan/rka-skpd/components/page/assign-tapd';
import { TITLES } from '@/features/perencanaan/rka-skpd/constants';

export const metadata = { title: TITLES['assign-tapd'] };

export default function Page() {
	return <RkaSkpdAssignTapdPage isModal />;
}
