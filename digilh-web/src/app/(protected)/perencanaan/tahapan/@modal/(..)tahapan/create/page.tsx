import { TahapanCreatePage } from '@/features/perencanaan/tahapan/components/page/create';
import { TITLES } from '@/features/perencanaan/tahapan/constants';

export const metadata = { title: TITLES.create };

export default function Page() {
	return <TahapanCreatePage isModal />;
}
