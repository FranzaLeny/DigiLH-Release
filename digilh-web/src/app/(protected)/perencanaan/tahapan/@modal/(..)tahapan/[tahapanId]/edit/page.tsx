import { TahapanEditPage } from '@/features/perencanaan/tahapan/components/page/edit';
import { TITLES } from '@/features/perencanaan/tahapan/constants';

export const metadata = { title: TITLES.edit };

export default function Page() {
	return <TahapanEditPage isModal />;
}
