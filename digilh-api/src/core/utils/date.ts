export const getCurrentYear = () =>
	Number(
		new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Makassar', year: 'numeric' })
			.formatToParts(new Date())
			.find((p) => p.type === 'year')!.value
	);

export const formatDate = (date: string | Date | number) => {
	const d = new Date(date);
	if (Number.isNaN(d.getTime())) return '';
	return new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }).format(
		d
	);
};
