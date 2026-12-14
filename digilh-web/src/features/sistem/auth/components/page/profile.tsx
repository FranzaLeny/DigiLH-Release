import { ProfileHero } from '../common/profile-hero';
import { ProfileTabs } from '../common/profile-tabs';

export const ProfilePage = () => {
	return (
		<section className='space-y-6'>
			<ProfileHero />
			<ProfileTabs />
		</section>
	);
};
