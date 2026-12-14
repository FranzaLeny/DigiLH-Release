export type LandingFeatureItem = {
	id: string | number;
	title: string;
	description: string;
	icon?: string;
};

export type LandingPageData = {
	hero: {
		titles: string[];
		description: string;
		imageUrl: string;
		brandName: string;
		organization: string;
	};
	features: { title: string; description: string; items: LandingFeatureItem[] };
	about: {
		name: string;
		nameDescription: string;
		address: string;
		badge: string;
		titles: string[];
		description: string;
		functionsTitle: string;
		functions: string[];
		visionTitle: string;
		visionDescription: string;
		latitude: string;
		longitude: string;
		mapUrl: string;
		mapImage: string;
	};
};

export type FooterSocialLink = { platform: 'facebook' | 'instagram' | 'youtube'; href: string };

export type FooterQuickLink = { label: string; href: string };

export type FooterData = {
	organization: { logoUrl: string; name: string; fullName: string; description: string };
	contact: { email: string; phone: string; address?: string; workingHours?: string };
	socialLinks: FooterSocialLink[];
	quickLinks: FooterQuickLink[];
	copyright: { year: number; text: string; creator: string; license?: string; licenseUrl?: string };
};

export type StatsItem = { value: string; label: string; suffix?: string; numericValue?: number };

export type FaqItem = { question: string; answer: string };

export type CtaData = {
	title: string;
	description: string;
	buttonText: string;
	buttonHref: string;
};

export type QuickAccessItem = {
	id: string;
	title: string;
	description: string;
	href: string;
	icon: string;
	badge?: string;
	isExternal?: boolean;
};

export type EnvironmentalIndicator = {
	id: string;
	title: string;
	value: string;
	unit: string;
	status: 'Sangat Baik' | 'Baik' | 'Sedang' | 'Perlu Perhatian' | 'Tercapai' | 'Meningkat';
	statusColor: 'emerald' | 'blue' | 'amber' | 'rose';
	description: string;
	period: string;
};

export type NewsItem = {
	id: string;
	title: string;
	slug: string;
	excerpt: string;
	date: string;
	category: string;
	imageUrl: string;
	readTime: string;
};

export type ProgramItem = {
	id: string;
	title: string;
	category: string;
	description: string;
	imageUrl: string;
	highlight: string;
};

export type ServiceItem = {
	id: string;
	title: string;
	description: string;
	target: string;
	processTime: string;
	icon: string;
	href?: string;
	actionLabel?: string;
	requirements?: string[];
	procedure?: string[];
	contactInfo?: string;
};

export type DocumentItem = {
	id: string;
	title: string;
	category: string;
	fileNumber: string;
	year: string;
	fileSize: string;
	downloadUrl: string;
};

export type CampaignMessage = { id: string; title: string; description: string; icon: string };

export type GalleryItem = {
	id: string;
	title: string;
	category: string;
	date: string;
	imageUrl: string;
	description: string;
};

export type AgendaItem = {
	id: string;
	title: string;
	date: string;
	time: string;
	location: string;
	organizer: string;
	status: 'Mendatang' | 'Berlangsung' | 'Selesai';
};

export type TransparencyItem = {
	id: string;
	title: string;
	description: string;
	year: string;
	docCount: number;
	href: string;
	icon: string;
};
