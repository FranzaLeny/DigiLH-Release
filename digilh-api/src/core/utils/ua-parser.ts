export const parseUserAgent = (userAgent: string) => {
	if (!userAgent || userAgent === 'unknown')
		return { browser: 'Unknown', device: 'Unknown', os: 'Unknown' };

	const ua = userAgent.toLowerCase();

	let browser = 'Unknown';
	if (ua.includes('brave')) browser = 'Brave';
	else if (
		ua.includes('chrome') &&
		!ua.includes('edge') &&
		!ua.includes('edg') &&
		!ua.includes('opr')
	)
		browser = 'Chrome';
	else if (ua.includes('safari') && !ua.includes('chrome')) browser = 'Safari';
	else if (ua.includes('firefox')) browser = 'Firefox';
	else if (ua.includes('edg')) browser = 'Edge';
	else if (ua.includes('opr') || ua.includes('opera')) browser = 'Opera';

	let os = 'Unknown';
	if (ua.includes('windows')) os = 'Windows';
	else if (ua.includes('android')) os = 'Android';
	else if (ua.includes('iphone') || ua.includes('ipad') || ua.includes('ios')) os = 'iOS';
	else if (ua.includes('mac os') || ua.includes('macintosh')) os = 'macOS';
	else if (ua.includes('linux')) os = 'Linux';

	let device = 'Desktop';
	if (/mobi|android|iphone|ipad|tablet|phone/i.test(userAgent)) device = 'Mobile';

	return { browser, device, os };
};
