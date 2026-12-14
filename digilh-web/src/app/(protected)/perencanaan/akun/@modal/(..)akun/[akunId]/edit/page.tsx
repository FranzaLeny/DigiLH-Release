import { AkunEditPage } from '@/features/perencanaan/akun/components/page/edit';
import { TITLES } from '@/features/perencanaan/akun/constants';

export const metadata = { title: TITLES.edit };

export default function Page() {
	return <AkunEditPage isModal />;
}
