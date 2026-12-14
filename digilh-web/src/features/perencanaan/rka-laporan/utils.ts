export const formatNumber = (value: number | null | undefined): string => {
	return new Intl.NumberFormat('id-ID').format(Number(value || 0));
};

export const getMonthName = (monthNumber: number): string => {
	const months = [
		'Januari',
		'Februari',
		'Maret',
		'April',
		'Mei',
		'Juni',
		'Juli',
		'Agustus',
		'September',
		'Oktober',
		'November',
		'Desember'
	];
	return months[monthNumber - 1] || '';
};

export const formatExecutionTime = (awal: number, akhir: number): string => {
	if (!awal || !akhir) return '-';
	if (awal === akhir) {
		return getMonthName(awal);
	}
	return `${getMonthName(awal)} s.d ${getMonthName(akhir)}`;
};
