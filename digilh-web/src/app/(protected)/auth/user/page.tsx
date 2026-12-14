import { UserListPage } from '@/features/sistem/auth/components/page/user-list';
import { TITLES } from '@/features/sistem/auth/constants';

export const metadata = { title: TITLES.list };

export default function Page() {
	return <UserListPage />;
}
