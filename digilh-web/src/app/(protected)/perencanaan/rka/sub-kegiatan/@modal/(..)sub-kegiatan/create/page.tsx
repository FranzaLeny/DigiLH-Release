import { RkaSubGiatCreatePage } from '@/features/perencanaan/rka-sub-kegiatan/components/page/create';
import { TITLES } from '@/features/perencanaan/rka-sub-kegiatan/constants';

export const metadata = { title: TITLES.create };

export default function Page() {
	return <RkaSubGiatCreatePage isModal />;
}
