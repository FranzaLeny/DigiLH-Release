import { RkaSubGiatEditPage } from '@/features/perencanaan/rka-sub-kegiatan/components/page/edit';
import { TITLES } from '@/features/perencanaan/rka-sub-kegiatan/constants';

export const metadata = { title: TITLES.edit };

export default function Page() {
	return <RkaSubGiatEditPage isModal />;
}
