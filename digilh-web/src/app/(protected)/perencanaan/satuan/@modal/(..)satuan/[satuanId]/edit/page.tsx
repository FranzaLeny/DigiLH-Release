import { SatuanEditPage } from '@/features/perencanaan/satuan/components/page/edit';
import { TITLES } from '@/features/perencanaan/satuan/constants';

export const metadata = { title: TITLES.edit };

export default function Page() {
	return <SatuanEditPage isModal />;
}
