export const formatNip = (nip?: string | null, prefix?: string) => {
	const cleanDigits = nip?.replace(/\D/g, '');
	return `${prefix} ${cleanDigits}`?.trim();
};
