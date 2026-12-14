import { SatuanCreatePage } from '@/features/perencanaan/satuan/components/page/create';
import { TITLES } from '@/features/perencanaan/satuan/constants';

export const metadata = { title: TITLES.create };

export default function Page() {
	return <SatuanCreatePage isModal />;
}
