import { ProfilePage } from '@/features/sistem/auth/components/page/profile';
import { TITLES } from '@/features/sistem/auth/constants';

export const metadata = { title: TITLES.profile };

export default function Page() {
	return <ProfilePage />;
}
