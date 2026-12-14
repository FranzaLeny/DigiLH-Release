import { RkaSubGiatViewPage } from '@/features/perencanaan/rka-sub-kegiatan/components/page/view';
import { TITLES } from '@/features/perencanaan/rka-sub-kegiatan/constants';

export const metadata = { title: TITLES.view };

export default function Page() {
	return <RkaSubGiatViewPage isModal />;
}
