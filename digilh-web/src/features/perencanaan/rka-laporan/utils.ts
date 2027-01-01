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
