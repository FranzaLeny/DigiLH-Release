import { AkunCreatePage } from '@/features/perencanaan/akun/components/page/create';
import { TITLES } from '@/features/perencanaan/akun/constants';

export const metadata = { title: TITLES.create };

export default function Page() {
	return <AkunCreatePage isModal />;
}
