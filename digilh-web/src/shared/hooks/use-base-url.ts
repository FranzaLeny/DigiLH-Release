export const useBaseUrl = () => {
	if (typeof window === 'undefined') return '';
	const { protocol, hostname } = window.location;
	return `${protocol}//${hostname}`;
};
