import { SECTION } from '@/shared/config/app-config';
import { AboutSection } from '../common/about-section';
import { ActivitySection } from '../common/activity-section';
import { DocumentsSection } from '../common/documents-section';
import { FaqSection } from '../common/faq-section';
import { FeaturesSection } from '../common/features-section';
import { HeroSection } from '../common/hero-section';
import { NewsSection } from '../common/news-section';
import { ServicesSection } from '../common/services-section';
import { StatsSection } from '../common/stats-section';

export const HomePage = async () => {
	const sec = SECTION;

	return (
		<>
			{/* 1. Hero Section */}
			<HeroSection badge={sec.heroBadge} />

			{/* 3. Profil & Tupoksi DLH */}
			<AboutSection
				addressTitle={sec.aboutAddressTitle}
				badge={sec.aboutBadge}
				misiTitle={sec.aboutMisiTitle}
				visionTitle={sec.aboutVisionTitle}
			/>

			{/* 4. Bidang Organisasi & Tata Kelola */}
			<FeaturesSection
				badge={sec.featuresBadge}
				description={sec.featuresDescription}
				title={sec.featuresTitle}
			/>

			{/* 5. Lingkungan Hidup dalam Data (Indikator Kualitas) */}
			<StatsSection badge={sec.statsBadge} description={sec.statsDescription} title={sec.statsTitle} />

			{/* 6. Berita & Informasi Terkini */}
			<NewsSection badge={sec.newsBadge} description={sec.newsDescription} title={sec.newsTitle} />

			{/* 7. Program & Inisiatif Unggulan */}
			<ActivitySection
				badge={sec.activitiesBadge}
				description={sec.activitiesDescription}
				title={sec.activitiesTitle}
			/>

			{/* 8. Katalog Layanan Masyarakat */}
			<ServicesSection
				badge={sec.servicesBadge}
				description={sec.servicesDescription}
				title={sec.servicesTitle}
			/>

			{/* 9. Dokumen & Keterbukaan Informasi Publik */}
			<DocumentsSection
				badge={sec.documentsBadge}
				description={sec.documentsDescription}
				title={sec.documentsTitle}
			/>

			{/* 10. Pertanyaan Umum (FAQ) */}
			<FaqSection badge={sec.faqBadge} description={sec.faqDescription} title={sec.faqTitle} />
		</>
	);
};
